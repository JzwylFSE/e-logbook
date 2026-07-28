"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../../utils/supabase/client";
import WorkdoneDiagramList from "@/components/WorkdoneDiagramList";
import { redirect } from "next/navigation";
import BackButton from "@/components/BackButton";

export default function AllDiagramsPage() {
  const [user, setUser] = useState(null);
  const [weeks, setWeeks] = useState([]);
  const [activities, setActivities] = useState([]);
  const [diagrams, setDiagrams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) redirect("/auth");
      setUser(user);

      const [
        { data: weekData },
        { data: activityData },
        { data: diagramData },
      ] = await Promise.all([
        supabase.from("weeks").select("*").eq("user_id", user.id),
        supabase.from("daily_activities").select("*").eq("user_id", user.id),
        supabase
          .from("drawings")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false }),
      ]);

      setWeeks(weekData || []);
      setActivities(activityData || []);
      setDiagrams(diagramData || []);
      setLoading(false);
    };

    fetchData();
  }, []);

  const handleDiagramDeleted = (id) => {
    setDiagrams((prev) => prev.filter((diagram) => diagram.id !== id));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <p className="text-slate-500 font-medium animate-pulse">Loading diagrams...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="w-full max-w-[1600px] mx-auto p-4 md:p-6 lg:p-8">
        <div className="bg-white rounded-2xl p-6 md:p-8 mb-8 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 shadow-sm border border-slate-200 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-purple-500"></div>
          <div className="flex items-center gap-4">
            <BackButton />
            <div>
              <h1 className="text-3xl font-bold text-slate-900">All Diagrams</h1>
              <p className="text-slate-500 mt-1 font-medium">
                View all your saved work analytics and technical drawings
              </p>
            </div>
          </div>
        </div>

        <div className="ed-card overflow-hidden">
          <WorkdoneDiagramList
            diagrams={diagrams}
            activities={activities}
            weeks={weeks}
            onDiagramDeleted={handleDiagramDeleted}
          />
        </div>
      </div>
    </div>
  );
}
