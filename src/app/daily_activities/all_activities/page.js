"use server"

import { createClientForServer } from "../../../../utils/supabase/server";
import ActivityTable from "@/components/ActivityTable";
import Link from "next/link";
import { redirect } from "next/navigation";
import BackButton from "@/components/BackButton";

export default async function AllActivitiesPage({ searchParams }) {
  const supabase = createClientForServer();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth");
  }

  // get sorting parameters from URL
  const sortColumn = searchParams.sort || "activity_date"
  const sortOrder = searchParams.order || "desc"

  const { data: activities } = await supabase
    .from("daily_activities")
    .select("*, weeks(week_number, start_date)")
    .eq("user_id", user.id)
    .order(sortColumn, { ascending: sortOrder === "asc" });

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="w-full max-w-[1600px] mx-auto p-4 md:p-6 lg:p-8">
        <div className="bg-white rounded-2xl p-6 md:p-8 mb-8 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 shadow-sm border border-slate-200 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-purple-500"></div>
          <div className="flex items-center gap-4">
            <BackButton />
            <div>
              <h1 className="text-3xl font-bold text-slate-900">All Activities</h1>
              <p className="text-slate-500 mt-1 font-medium">
                View and manage your entire history of logged activities
              </p>
            </div>
          </div>
        </div>
        <div className="ed-card overflow-hidden">
        <ActivityTable 
          activities={activities} 
          sortColumn={sortColumn}
          sortOrder={sortOrder}
        />
        </div>
      </div>
    </div>
  );
}