import React from "react";
import { createClientForServer } from "../../utils/supabase/server";
import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import {
  BarChart3,
  CheckCircle2,
  Settings,
  TrendingUp,
  Clock,
  Plus,
  Download,
  BookOpen,
  CalendarDays,
  FileSignature
} from "lucide-react";

export default async function Home() {
  const supabase = createClientForServer();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth");
  }

  // Fetch profile
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("avatar_url, full_name, email")
    .eq("id", user.id)
    .single();

  if (error) {
    console.error("Profile fetch error:", error);
  }

  let avatarUrl = "";
  if (profile?.avatar_url) {
    try {
      const { data } = await supabase.storage
        .from("avatars")
        .createSignedUrl(profile.avatar_url, 60 * 60);
      avatarUrl = data?.signedUrl || "";
    } catch (err) {
      console.error("createSignedUrl error:", err);
      avatarUrl = "";
    }
  }

  // Fetch activities for metrics
  const { data: allActivities } = await supabase
    .from("daily_activities")
    .select("hours_logged, supervisor_signature")
    .eq("user_id", user.id);

  let totalHours = 0;
  let totalTasks = 0;
  let pendingSignatures = 0;

  if (allActivities) {
    totalTasks = allActivities.length;
    totalHours = allActivities.reduce((sum, act) => sum + (Number(act.hours_logged) || 0), 0);
    pendingSignatures = allActivities.filter(act => !act.supervisor_signature).length;
  }

  // Fetch unique weeks count
  const { count: totalWeeks } = await supabase
    .from("weeks")
    .select("*", { count: 'exact', head: true })
    .eq("user_id", user.id);

  // Fetch recent activities
  const { data: recentActivities } = await supabase
    .from("daily_activities")
    .select("*, weeks(week_number)")
    .eq("user_id", user.id)
    .order("activity_date", { ascending: false })
    .limit(5);

  const firstName = profile?.full_name?.split(" ")[0] || "Student";

  return (
    <div className="min-h-screen pb-12">
      {/* Dashboard Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="container mx-auto px-6 py-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-slate-500 mb-1">Student Dashboard</p>
              <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
                Welcome back, {firstName}!
              </h1>
              <p className="text-slate-600 mt-2 max-w-2xl">
                You're making great progress. You have logged {totalHours} total hours and have {pendingSignatures} activities pending supervisor review.
              </p>
            </div>
            
            <div className="flex gap-3">
              <Link
                href="/daily_activities"
                className="ed-btn-primary"
              >
                <Plus className="w-4 h-4" />
                Log Activity
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 mt-8">
        {/* Metric Cards Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="ed-card p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center">
                <Clock className="w-6 h-6 text-indigo-600" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Hours Logged</p>
                <h3 className="text-2xl font-bold text-slate-900">{totalHours}<span className="text-sm text-slate-500 font-medium ml-1">hrs</span></h3>
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <TrendingUp className="w-4 h-4 text-emerald-500 mr-1" />
              <span className="text-emerald-600 font-medium">Keep it up!</span>
            </div>
          </div>

          <div className="ed-card p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Completed Tasks</p>
                <h3 className="text-2xl font-bold text-slate-900">{totalTasks}</h3>
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <span className="text-slate-500">Across {totalWeeks || 0} different weeks</span>
            </div>
          </div>

          <div className="ed-card p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center">
                <FileSignature className="w-6 h-6 text-amber-600" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Pending Signatures</p>
                <h3 className="text-2xl font-bold text-slate-900">{pendingSignatures}</h3>
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <Link href="/daily_activities/all_activities" className="text-amber-600 font-medium cursor-pointer hover:underline">Review now →</Link>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {/* Recent Activities List */}
            <div className="ed-card">
              <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                <h2 className="text-lg font-bold text-slate-900">Recent Activities</h2>
                <Link href="/daily_activities/all_activities" className="text-sm font-medium text-indigo-600 hover:text-indigo-700">View All</Link>
              </div>
              <div className="divide-y divide-slate-100">
                {recentActivities && recentActivities.length > 0 ? (
                  recentActivities.map((activity) => {
                    const isPending = !activity.supervisor_signature;
                    return (
                      <div key={activity.id} className="p-6 flex items-center justify-between hover:bg-slate-50 transition-colors">
                        <div className="flex items-start gap-4">
                          <div className={`w-10 h-10 rounded-lg border flex items-center justify-center mt-1 flex-shrink-0 ${
                            isPending ? "bg-amber-50 border-amber-100 text-amber-500" : "bg-indigo-50 border-indigo-100 text-indigo-600"
                          }`}>
                            <CalendarDays className="w-5 h-5" />
                          </div>
                          <div className="min-w-0 pr-4">
                            <p className="font-semibold text-slate-900 truncate">{activity.nature_of_activity}</p>
                            <p className="text-sm text-slate-500 mt-1 line-clamp-1">{activity.description}</p>
                            <p className="text-xs text-slate-400 mt-2 font-medium">
                              Week {activity.weeks?.week_number} • {new Date(activity.activity_date).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <span className={`px-3 py-1 text-xs rounded-full font-semibold whitespace-nowrap border ${
                          isPending 
                            ? "bg-amber-50 text-amber-700 border-amber-200" 
                            : "bg-emerald-50 text-emerald-700 border-emerald-200"
                        }`}>
                          {isPending ? "Pending Sign" : "Completed"}
                        </span>
                      </div>
                    );
                  })
                ) : (
                  <div className="p-12 text-center">
                    <p className="text-slate-500 font-medium">No recent activities found. Start logging!</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <aside className="space-y-6">
            {/* Quick Actions List */}
            <div className="ed-card p-6">
              <h2 className="text-lg font-bold text-slate-900 mb-4">Quick Links</h2>
              <ul className="space-y-2">
                <li>
                  <Link href="/weeks" className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 text-slate-700 font-medium transition-colors border border-transparent hover:border-slate-200 group">
                    <div className="w-8 h-8 rounded bg-white border border-slate-200 flex items-center justify-center shadow-sm group-hover:border-indigo-200">
                      <BookOpen className="w-4 h-4 text-indigo-600" />
                    </div>
                    View Weekly Logs
                  </Link>
                </li>
                <li>
                  <Link href="/workdone_diagram" className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 text-slate-700 font-medium transition-colors border border-transparent hover:border-slate-200 group">
                    <div className="w-8 h-8 rounded bg-white border border-slate-200 flex items-center justify-center shadow-sm group-hover:border-indigo-200">
                      <BarChart3 className="w-4 h-4 text-indigo-600" />
                    </div>
                    Create Work Diagram
                  </Link>
                </li>
                <li>
                  <div className="w-full relative flex items-center gap-3 p-3 rounded-lg text-slate-400 font-medium transition-colors border border-transparent cursor-not-allowed text-left group">
                    <div className="w-8 h-8 rounded bg-slate-50 border border-slate-100 flex items-center justify-center shadow-sm">
                      <Download className="w-4 h-4 text-slate-400" />
                    </div>
                    <span>Export PDF Report</span>
                    <span className="ml-auto bg-slate-100 text-slate-500 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">Coming Soon</span>
                  </div>
                </li>
                <li>
                  <Link href="/settings" className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 text-slate-700 font-medium transition-colors border border-transparent hover:border-slate-200 group">
                    <div className="w-8 h-8 rounded bg-white border border-slate-200 flex items-center justify-center shadow-sm group-hover:border-indigo-200">
                      <Settings className="w-4 h-4 text-indigo-600" />
                    </div>
                    Account Settings
                  </Link>
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
