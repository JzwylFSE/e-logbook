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

  return (
    <div className="min-h-screen pb-12">
      {/* Dashboard Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="container mx-auto px-6 py-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-slate-500 mb-1">Student Dashboard</p>
              <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
                Welcome back, {profile?.full_name?.split(" ")[0] || "Student"}!
              </h1>
              <p className="text-slate-600 mt-2 max-w-2xl">
                You're making great progress. You have logged 12 hours this week and have 3 activities pending supervisor review.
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
                <h3 className="text-2xl font-bold text-slate-900">42<span className="text-sm text-slate-500 font-medium ml-1">hrs</span></h3>
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <TrendingUp className="w-4 h-4 text-emerald-500 mr-1" />
              <span className="text-emerald-600 font-medium">+15%</span>
              <span className="text-slate-500 ml-1">from last week</span>
            </div>
          </div>

          <div className="ed-card p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Completed Tasks</p>
                <h3 className="text-2xl font-bold text-slate-900">18</h3>
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <span className="text-slate-500">Across 3 different weeks</span>
            </div>
          </div>

          <div className="ed-card p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center">
                <FileSignature className="w-6 h-6 text-amber-600" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Pending Signatures</p>
                <h3 className="text-2xl font-bold text-slate-900">3</h3>
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <span className="text-amber-600 font-medium cursor-pointer hover:underline">Review now →</span>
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
                <div className="p-6 flex items-center justify-between hover:bg-slate-50 transition-colors">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center mt-1">
                      <CalendarDays className="w-5 h-5 text-indigo-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900">Frontend Development</p>
                      <p className="text-sm text-slate-500 mt-1">Implemented standard UI components for the dashboard.</p>
                      <p className="text-xs text-slate-400 mt-2 font-medium">Today, 2:30 PM</p>
                    </div>
                  </div>
                  <span className="px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs rounded-full font-semibold whitespace-nowrap">
                    Completed
                  </span>
                </div>
                
                <div className="p-6 flex items-center justify-between hover:bg-slate-50 transition-colors">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center mt-1">
                      <CalendarDays className="w-5 h-5 text-slate-500" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900">Database Schema Design</p>
                      <p className="text-sm text-slate-500 mt-1">Mapped out tables for student activities.</p>
                      <p className="text-xs text-slate-400 mt-2 font-medium">Yesterday, 10:15 AM</p>
                    </div>
                  </div>
                  <span className="px-3 py-1 bg-amber-50 text-amber-700 border border-amber-200 text-xs rounded-full font-semibold whitespace-nowrap">
                    Pending Sign
                  </span>
                </div>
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
                  <button className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 text-slate-700 font-medium transition-colors border border-transparent hover:border-slate-200 group cursor-pointer text-left">
                    <div className="w-8 h-8 rounded bg-white border border-slate-200 flex items-center justify-center shadow-sm group-hover:border-indigo-200">
                      <Download className="w-4 h-4 text-indigo-600" />
                    </div>
                    Export PDF Report
                  </button>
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
