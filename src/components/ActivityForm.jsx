"use client";

import { useState, useEffect } from "react";
import { supabase } from "../../utils/supabase/client";
import { useRouter } from "next/navigation";
import SignaturePadRaw from "./SignaturePadRaw";
import { Calendar, ListOrdered, FileText, CheckCircle2, PenTool, FileSignature } from "lucide-react";

export default function ActivityForm({
  initialData = null,
  weeks = [],
  userId,
  isEditMode = false, 
}) {
  const router = useRouter();
  const [formData, setFormData] = useState({
    activity_date: initialData?.activity_date?.split("T")[0] || "",
    nature_of_activity: initialData?.nature_of_activity || "",
    description: initialData?.description || "",
    week_id: initialData?.week_id || weeks[0]?.id || "",
    hours_logged: initialData?.hours_logged || 8,
    student_signature: initialData?.student_signature || "",
    supervisor_signature: initialData?.supervisor_signature || "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [signaturePadKey, setSignaturePadKey] = useState(Date.now());

  useEffect(() => {
    // If weeks change and week_id is not set, set default
    if (weeks?.length > 0 && !formData.week_id) {
      setFormData((prev) => ({
        ...prev,
        week_id: weeks[0].id,
      }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weeks]);

  // Utility function to upload signature to Supabase Storage
  const uploadSignatureToStorage = async (base64Image, type, userId) => {
    if (!base64Image || !base64Image.startsWith("data:image")) return null;

    try {
      // Convert base64 to blob
      const base64Data = base64Image.split(",")[1];
      const byteString = atob(base64Data);
      const mimeString = base64Image.split(",")[0].split(":")[1].split(";")[0];

      const ab = new ArrayBuffer(byteString.length);
      const ia = new Uint8Array(ab);

      for (let i = 0; i < byteString.length; i++) {
        ia[i] = byteString.charCodeAt(i);
      }

      const blob = new Blob([ab], { type: mimeString });
      const fileName = `${type}/${userId}-${Date.now()}.png`;

      // Upload to Supabase Storage
      const { data, error } = await supabase.storage
        .from("signatures")
        .upload(fileName, blob);

      if (error) throw error;

      // Return the file path
      return data.path;
    } catch (error) {
      console.error(`Error uploading ${type} signature:`, error);
      throw error;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Upload signatures to storage and get file paths
      let studentSignaturePath = null;
      let supervisorSignaturePath = null;

      if (
        formData.student_signature &&
        formData.student_signature.startsWith("data:image")
      ) {
        studentSignaturePath = await uploadSignatureToStorage(
          formData.student_signature,
          "student",
          userId
        );
      }

      if (
        formData.supervisor_signature &&
        formData.supervisor_signature.startsWith("data:image")
      ) {
        supervisorSignaturePath = await uploadSignatureToStorage(
          formData.supervisor_signature,
          "supervisor",
          userId
        );
      }

      // Prepare submission data with file paths instead of base64
      const submissionData = {
        activity_date: new Date(formData.activity_date).toISOString(),
        nature_of_activity: formData.nature_of_activity,
        description: formData.description,
        week_id: formData.week_id,
        hours_logged: parseInt(formData.hours_logged) || 0,
        student_signature: studentSignaturePath, // Now storing file path instead of base64
        supervisor_signature: supervisorSignaturePath, // Now storing file path instead of base64
      };

      if (isEditMode && initialData?.id) {
        const { data, error } = await supabase
          .from("daily_activities")
          .update(submissionData)
          .eq("id", initialData.id)
          .select();

        if (error) throw error;
      } else {
        if (!userId) throw new Error("User ID is required");
        const { data, error } = await supabase
          .from("daily_activities")
          .insert([
            {
              ...submissionData,
              user_id: userId,
            },
          ])
          .select();

        if (error) throw error;
      }

      // Reset form after success
      setFormData({
        activity_date: "",
        nature_of_activity: "",
        description: "",
        week_id: weeks[0]?.id || "",
        hours_logged: 8,
        student_signature: "",
        supervisor_signature: "",
      });
      setSignaturePadKey(Date.now());
      router.push("/daily_activities");
    } catch (error) {
      console.error("Error submitting form:", error);
      alert(`Error: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSignatureSave = (type, signature) => {
    setFormData((prev) => ({
      ...prev,
      [type]: signature,
    }));
  };

  return (
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="group">
            <label htmlFor="week_id" className="flex items-center gap-2 text-sm font-bold text-slate-700 mb-2 group-focus-within:text-indigo-600 transition-colors">
              <ListOrdered className="w-4 h-4 text-indigo-500" />
              Academic Week
            </label>
            {weeks?.length > 0 ? (
              <div className="relative">
                <select
                  id="week_id"
                  name="week_id"
                  value={formData.week_id}
                  onChange={handleChange}
                  className="ed-input w-full bg-slate-50 hover:bg-slate-100 focus:bg-white transition-all cursor-pointer appearance-none"
                  required
                >
                  {weeks.map((week) => (
                    <option key={week.id} value={week.id}>
                      Week {week.week_number} (
                      {new Date(week.start_date).toLocaleDateString("en-GB")})
                    </option>
                  ))}
                </select>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                </div>
              </div>
            ) : (
              <div className="text-rose-600 text-sm mt-2 font-medium bg-rose-50 p-3 rounded-lg border border-rose-100 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                No weeks available. Please create a week first.
              </div>
            )}
          </div>

          <div className="group">
            <label htmlFor="activity_date" className="flex items-center gap-2 text-sm font-bold text-slate-700 mb-2 group-focus-within:text-indigo-600 transition-colors">
              <Calendar className="w-4 h-4 text-indigo-500" />
              Date of Activity
            </label>
            <input
              id="activity_date"
              type="date"
              name="activity_date"
              value={formData.activity_date}
              onChange={handleChange}
              className="ed-input w-full bg-slate-50 hover:bg-slate-100 focus:bg-white transition-all cursor-pointer"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="group">
            <label htmlFor="nature_of_activity" className="flex items-center gap-2 text-sm font-bold text-slate-700 mb-2 group-focus-within:text-indigo-600 transition-colors">
              <PenTool className="w-4 h-4 text-indigo-500" />
              Nature of Activity
            </label>
            <input
              id="nature_of_activity"
              type="text"
              name="nature_of_activity"
              value={formData.nature_of_activity}
              onChange={handleChange}
              placeholder="e.g., Database Design, UI Implementation"
              className="ed-input w-full bg-slate-50 hover:bg-slate-100 focus:bg-white transition-all placeholder:text-slate-400"
              required
            />
          </div>

          <div className="group">
            <label htmlFor="hours_logged" className="flex items-center gap-2 text-sm font-bold text-slate-700 mb-2 group-focus-within:text-indigo-600 transition-colors">
              <span className="text-indigo-500 font-bold">⏱</span>
              Hours Logged
            </label>
            <input
              id="hours_logged"
              type="number"
              name="hours_logged"
              value={formData.hours_logged}
              onChange={handleChange}
              min="1"
              max="24"
              className="ed-input w-full bg-slate-50 hover:bg-slate-100 focus:bg-white transition-all"
              required
            />
          </div>
        </div>

        <div className="group">
          <label htmlFor="description" className="flex items-center gap-2 text-sm font-bold text-slate-700 mb-2 group-focus-within:text-indigo-600 transition-colors">
            <FileText className="w-4 h-4 text-indigo-500" />
            Detailed Description
          </label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={4}
            className="ed-input w-full bg-slate-50 hover:bg-slate-100 focus:bg-white transition-all placeholder:text-slate-400 resize-y"
            placeholder="Describe the tasks completed, challenges faced, and outcomes."
          />
        </div>

        <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 mt-8">
          <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-5 uppercase tracking-wider">
            <FileSignature className="w-4 h-4 text-slate-500" />
            Required Signatures
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <SignaturePadRaw
              key={signaturePadKey + "-student"}
              label="Student Signature"
              onSave={(sig) => handleSignatureSave("student_signature", sig)}
              initialValue={
                formData.student_signature?.startsWith?.("data:image")
                  ? formData.student_signature
                  : null
              }
            />
            <SignaturePadRaw
              key={signaturePadKey + "-supervisor"}
              label="Supervisor Signature"
              onSave={(sig) => handleSignatureSave("supervisor_signature", sig)}
              initialValue={
                formData.supervisor_signature?.startsWith?.("data:image")
                  ? formData.supervisor_signature
                  : null
              }
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-6 border-t border-slate-200 mt-8">
          <button
            type="button"
            onClick={() => {
              setFormData({
                activity_date: "",
                nature_of_activity: "",
                description: "",
                week_id: weeks[0]?.id || "",
                hours_logged: 8,
                student_signature: "",
                supervisor_signature: "",
              });
              router.push("/daily_activities");
            }}
            className="px-5 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 font-bold text-sm transition-all shadow-sm hover:shadow cursor-pointer"
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className={`ed-btn-primary shadow-md hover:shadow-lg transform active:scale-95 transition-all flex items-center gap-2 ${
              isSubmitting ? "opacity-70 cursor-wait" : "cursor-pointer"
            }`}
          >
            {isSubmitting ? (
              <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
            ) : (
              <CheckCircle2 className="w-4 h-4" />
            )}
            {isSubmitting
              ? isEditMode
                ? "Saving..."
                : "Logging..."
              : isEditMode
              ? "Save Changes"
              : "Log Activity"}
          </button>
        </div>
      </form>
  );
}
