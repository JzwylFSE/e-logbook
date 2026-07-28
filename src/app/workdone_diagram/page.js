"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../utils/supabase/client";
import WorkdoneDiagramForm from "@/components/WorkdoneDiagramForm";
import WorkdoneDiagramList from "@/components/WorkdoneDiagramList";
import { redirect } from "next/navigation";
import Link from "next/link";
import BackButton from "@/components/BackButton";
import { BarChart3 } from "lucide-react";

export default function WorkdoneDiagramPage() {
  const [user, setUser] = useState(null);
  const [weeks, setWeeks] = useState([]);
  const [activities, setActivities] = useState([]);
  const [diagrams, setDiagrams] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load user & data
  useEffect(() => {
    const fetchData = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        redirect("/auth");
      }
      setUser(user);

      const [
        { data: weekData },
        { data: activityData },
        { data: diagramData },
      ] = await Promise.all([
        supabase
          .from("weeks")
          .select("*")
          .eq("user_id", user.id)
          .order("start_date", { ascending: false }),
        supabase
          .from("daily_activities")
          .select("*")
          .eq("user_id", user.id)
          .order("activity_date", { ascending: false }),
        supabase
          .from("drawings")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(1),
      ]);

      setWeeks(weekData || []);
      setActivities(activityData || []);
      setDiagrams(diagramData || []);
      setLoading(false);
    };

    fetchData();
  }, []);

  const handleDiagramSaved = (newDiagram) => {
    setDiagrams((prev) => [newDiagram, ...prev]);
  };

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
        {/* Header Section */}
        <div className="bg-white rounded-2xl p-6 md:p-8 mb-8 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 shadow-sm border border-slate-200 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-purple-500"></div>
          <div className="flex items-center gap-4">
            <BackButton />
            <div>
              <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
                <BarChart3 className="w-8 h-8 text-indigo-500" />
                Work Analytics & Diagrams
              </h1>
              <p className="text-slate-500 mt-1 font-medium">
                Visualize your progress and attach technical drawings
              </p>
            </div>
          </div>
          
          <Link
            href="/workdone_diagram/all_diagrams"
            className="ed-btn-primary"
          >
            All Diagrams →
          </Link>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Form for adding diagrams */}
          <div className="xl:col-span-1">
            {user && (
              <WorkdoneDiagramForm
                weeks={weeks}
                userId={user.id}
                activities={activities}
                onDiagramSaved={handleDiagramSaved}
              />
            )}
          </div>

          {/* List of diagrams */}
          <div className="xl:col-span-2">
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
      </div>
    </div>
  );
}