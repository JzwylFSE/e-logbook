// app/activities/edit/[id]/page.js
"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { createClient } from "../../../../../utils/supabase/client";
import ActivityForm from "@/components/ActivityForm";
import BackButton from "@/components/BackButton";

export default function EditActivityPage() {
  const supabase = createClient();
  const router = useRouter();
  const params = useParams();
  const [activityData, setActivityData] = useState(null);
  const [weeks, setWeeks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch the activity to edit
        const { data: activity, error: activityError } = await supabase
          .from("daily_activities")
          .select("*")
          .eq("id", params.id)
          .single();

        if (activityError) throw activityError;

        // Fetch weeks for dropdown
        const { data: weeksData, error: weeksError } = await supabase
          .from("weeks")
          .select("*")
          .order("start_date", { ascending: false });

        if (weeksError) throw weeksError;

        setActivityData(activity);
        setWeeks(weeksData);
      } catch (error) {
        console.error("Error fetching data:", error);
        router.push("/daily_activities?error=activity_not_found");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id]);

  if (loading) return <div className="p-4">Loading activity details...</div>;
  if (!activityData) return <div className="p-4">Activity not found</div>;

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="w-full max-w-[1600px] mx-auto p-4 md:p-6 lg:p-8">
        <div className="bg-white rounded-2xl p-6 md:p-8 mb-8 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 shadow-sm border border-slate-200 relative overflow-hidden max-w-2xl">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-purple-500"></div>
          <div className="flex items-center gap-4">
            <BackButton />
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Edit Activity Log</h1>
              <p className="text-slate-500 mt-1 font-medium">Update the details of your recorded activity</p>
            </div>
          </div>
        </div>
        <div className="max-w-2xl">
          <div className="ed-card p-6">
            <ActivityForm
              initialData={activityData}
              weeks={weeks}
              isEditMode={true}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
