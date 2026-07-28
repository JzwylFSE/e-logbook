"use client";

import { useState, useRef, useEffect } from "react";
import { supabase } from "../../utils/supabase/client";
import { ReactSketchCanvas } from "react-sketch-canvas";
import { Eraser, Pen, Undo2, Redo2, Trash2, Save } from "lucide-react";

export default function WorkdoneDiagramForm({ weeks, userId, activities, onDiagramSaved }) {
  const canvasRef = useRef(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedWeek, setSelectedWeek] = useState("");
  const [selectedActivity, setSelectedActivity] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [filteredActivities, setFilteredActivities] = useState([]);

  // Drawing controls
  const [strokeColor, setStrokeColor] = useState("#0D9488"); // Teal primary as default
  const [strokeWidth, setStrokeWidth] = useState(4);
  const [eraser, setEraser] = useState(false);

  useEffect(() => {
    if (weeks?.length > 0 && !selectedWeek) {
      setSelectedWeek(weeks[0].id);
    }
  }, [weeks]);

  useEffect(() => {
    if (selectedWeek && activities) {
      const filtered = activities.filter(
        (activity) => activity.week_id?.toString() === selectedWeek.toString()
      );
      setFilteredActivities(filtered);
      setSelectedActivity("");
    }
  }, [selectedWeek, activities]);

  const handleSave = async () => {
    if (!title || !selectedWeek || !selectedActivity) {
      alert("Please select a week, activity, and provide a title");
      return;
    }

    setIsSubmitting(true);
    try {
      const drawingData = await canvasRef.current.exportPaths();
      if (!drawingData.length) throw new Error("Please create a drawing first");

      const insertData = {
        user_id: userId,
        week_id: selectedWeek,
        activity_id: selectedActivity,
        title,
        description,
        drawing_data: drawingData,
        created_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from("drawings")
        .insert([insertData])
        .select();

      if (error) throw error;

      if (data?.[0] && onDiagramSaved) {
        onDiagramSaved(data[0]);
      }

      // Reset
      setTitle("");
      setDescription("");
      setSelectedActivity("");
      canvasRef.current.clearCanvas();
    } catch (error) {
      alert(`Failed to save diagram: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="ed-card p-8 shadow-md space-y-6 mb-8">
      <div className="border-b border-slate-200 pb-5 mb-6">
        <h2 className="text-xl font-bold text-slate-900">Create New Diagram</h2>
        <p className="text-sm text-slate-500 mt-1">Illustrate your work process using the canvas below.</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Week Selection */}
        <div>
          <label htmlFor="week_select" className="block text-sm font-semibold text-slate-700 mb-2">Academic Week</label>
          <select
            id="week_select"
            value={selectedWeek}
            onChange={(e) => setSelectedWeek(e.target.value)}
            className="ed-input w-full"
          >
            {weeks?.map((week) => (
              <option key={week.id} value={week.id}>
                Week {week.week_number} ({new Date(week.start_date).toLocaleDateString("en-GB")})
              </option>
            ))}
          </select>
        </div>

        {/* Activity Selection */}
        <div>
          <label htmlFor="activity_select" className="block text-sm font-semibold text-slate-700 mb-2">Activity</label>
          <select
            id="activity_select"
            value={selectedActivity}
            onChange={(e) => setSelectedActivity(e.target.value)}
            className="ed-input w-full"
          >
            <option value="">Select Activity</option>
            {filteredActivities.map((activity) => (
              <option key={activity.id} value={activity.id}>
                {activity.nature_of_activity} ({new Date(activity.activity_date).toLocaleDateString("en-GB")})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-6">
        {/* Title */}
        <div>
          <label htmlFor="diagram_title" className="block text-sm font-semibold text-slate-700 mb-2">Diagram Title</label>
          <input
            id="diagram_title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., System Architecture Flowchart"
            className="ed-input w-full"
          />
        </div>

        {/* Description */}
        <div>
          <label htmlFor="diagram_desc" className="block text-sm font-semibold text-slate-700 mb-2">Description</label>
          <textarea
            id="diagram_desc"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="ed-input w-full"
            placeholder="Optional detailed description"
          />
        </div>
      </div>

      <div className="bg-slate-50 rounded-xl border border-slate-200 p-6 space-y-4">
        <label className="block text-sm font-bold text-slate-900 uppercase tracking-wider">Canvas</label>
        
        {/* Drawing Controls */}
        <div className="flex gap-3 flex-wrap items-center bg-white p-3 rounded-lg border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 border-r border-slate-200 pr-3">
            <input 
              type="color" 
              value={strokeColor} 
              onChange={(e) => setStrokeColor(e.target.value)} 
              className="w-8 h-8 rounded cursor-pointer border-0 p-0"
              title="Stroke Color"
            />
            <input
              type="number"
              min="1"
              max="20"
              value={strokeWidth}
              onChange={(e) => setStrokeWidth(Number(e.target.value))}
              className="w-16 ed-input py-1 text-sm text-center"
              title="Stroke Width"
            />
          </div>
          
          <button 
            onClick={() => setEraser(false)} 
            className={`p-2 rounded-lg transition-colors cursor-pointer flex items-center gap-1 ${!eraser ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:bg-slate-100'}`}
            title="Pen"
          >
            <Pen className="w-4 h-4" />
          </button>
          <button 
            onClick={() => setEraser(true)} 
            className={`p-2 rounded-lg transition-colors cursor-pointer flex items-center gap-1 ${eraser ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:bg-slate-100'}`}
            title="Eraser"
          >
            <Eraser className="w-4 h-4" />
          </button>
          
          <div className="h-6 w-px bg-slate-200 mx-1"></div>
          
          <button onClick={() => canvasRef.current?.undo()} className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg cursor-pointer transition-colors" title="Undo">
            <Undo2 className="w-4 h-4" />
          </button>
          <button onClick={() => canvasRef.current?.redo()} className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg cursor-pointer transition-colors" title="Redo">
            <Redo2 className="w-4 h-4" />
          </button>
          
          <div className="flex-1"></div>
          
          <button onClick={() => canvasRef.current?.clearCanvas()} className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer transition-colors flex items-center gap-1 text-sm font-medium">
            <Trash2 className="w-4 h-4" /> Clear
          </button>
        </div>

        {/* Canvas */}
        <div className="border border-slate-300 rounded-xl overflow-hidden bg-white shadow-sm">
          <ReactSketchCanvas
            ref={canvasRef}
            width="100%"
            height="400px"
            strokeWidth={strokeWidth}
            strokeColor={strokeColor}
            eraserWidth={strokeWidth}
            withViewBox
            eraserMode={eraser}
            className="cursor-crosshair"
          />
        </div>
      </div>

      {/* Save */}
      <div className="flex justify-end pt-6 border-t border-slate-200 mt-6">
        <button
          onClick={handleSave}
          disabled={isSubmitting}
          className={`ed-btn-primary px-6 ${
            isSubmitting ? "opacity-70 cursor-not-allowed" : "cursor-pointer"
          }`}
        >
          <Save className="w-4 h-4" />
          {isSubmitting ? "Saving..." : "Save Diagram"}
        </button>
      </div>
    </div>
  );
}
