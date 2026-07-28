import { redirect } from "next/navigation";
import { createClientForServer } from "../../../utils/supabase/server";
import Link from "next/link";
import ActivityForm from "@/components/ActivityForm";
import ActivityTable from "@/components/ActivityTable";
import BackButton from "@/components/BackButton";
import { Calendar, Plus, TrendingUp } from "lucide-react";

export default async function DailyActivitiesPage() {
  const supabase = createClientForServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth");
  }

  // Fetch recent activities with enhanced data
  const { data: activities } = await supabase
    .from("daily_activities")
    .select("*, weeks(week_number, start_date, end_date)")
    .eq("user_id", user.id)
    .order("activity_date", { ascending: false })
    .limit(5);

  // Fetch weeks for the form
  const { data: weeks } = await supabase
    .from("weeks")
    .select("*")
    .eq("user_id", user.id)
    .order("start_date", { ascending: false });

  // Check if user has any weeks created
  const hasWeeks = weeks && weeks.length > 0;
  
  // Get today's activities count for stats
  const today = new Date().toISOString().split('T')[0];
  const { count: todayActivitiesCount } = await supabase
    .from("daily_activities")
    .select("*", { count: 'exact', head: true })
    .eq("user_id", user.id)
    .eq("activity_date", today);

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="w-full max-w-[1600px] mx-auto p-4 md:p-6 lg:p-8">
        {/* Header Section with Stats */}
        <div className="bg-white rounded-2xl p-6 md:p-8 mb-8 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 shadow-sm border border-slate-200 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-purple-500"></div>
          <div className="flex items-center gap-4">
            <BackButton />
            <div>
              <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
                <Calendar className="w-8 h-8 text-indigo-500" />
                Daily Activities
              </h1>
              <p className="text-slate-500 mt-1 font-medium">
                Log your daily work activities and track your progress
              </p>
            </div>
          </div>
          
          {/* Quick Stats */}
          <div className="flex gap-4">
            <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 min-w-[120px]">
              <div className="text-2xl font-bold text-indigo-600">{todayActivitiesCount || 0}</div>
              <div className="text-sm text-indigo-800 font-semibold">Today's Logs</div>
            </div>
            <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4 min-w-[120px]">
              <div className="text-2xl font-bold text-emerald-600">{activities?.length || 0}</div>
              <div className="text-sm text-emerald-800 font-semibold">Recent</div>
            </div>
          </div>
        </div>

        {/* Week Guidance Banner */}
        {!hasWeeks && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 mb-6">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-amber-100 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-amber-600 font-bold text-lg leading-none">💡</span>
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-amber-900 mb-1">
                  No Weeks Created Yet
                </h3>
                <p className="text-amber-800 text-sm mb-3 font-medium">
                  You need to create a week before logging daily activities. This helps organize your logs by time periods.
                </p>
                <Link
                  href="/weeks"
                  className="inline-flex items-center gap-2 bg-amber-100 hover:bg-amber-200 text-amber-900 px-4 py-2 rounded-lg text-sm font-bold transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Create Your First Week
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Form Section - 2/3 width on large screens */}
          <div className="xl:col-span-2">
            <div className="ed-card p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-slate-900">
                  Log New Activity
                </h2>
                {hasWeeks && (
                  <div className="text-sm font-semibold text-slate-500 bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
                    {weeks.length} week{weeks.length !== 1 ? 's' : ''} available
                  </div>
                )}
              </div>
              
              <ActivityForm 
                weeks={weeks} 
                userId={user.id} 
                isEditMode={false}
                initialData={null}
              />
            </div>
          </div>

          {/* Sidebar - 1/3 width on large screens */}
          <div className="space-y-6">
            {/* Quick Week Navigation */}
            {hasWeeks && (
              <div className="ed-card p-6">
                <h3 className="font-bold text-slate-900 mb-5 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-indigo-600" />
                  Current Week
                </h3>
                {weeks.slice(0, 2).map((week) => (
                  <div key={week.id} className="mb-4 last:mb-0 border-b border-slate-100 last:border-0 pb-3 last:pb-0">
                    <div className="flex justify-between items-center text-sm mb-1">
                      <span className="font-bold text-slate-800">
                        Week {week.week_number}
                      </span>
                      <span className="text-slate-500 font-medium text-xs">
                        {new Date(week.start_date).toLocaleDateString()}
                      </span>
                    </div>
                    <Link
                      href={`/weeks/${week.id}`}
                      className="text-indigo-600 hover:text-indigo-700 text-xs font-bold block text-right mt-1 transition-colors"
                    >
                      View Details →
                    </Link>
                  </div>
                ))}
                <Link
                  href="/weeks"
                  className="w-full mt-4 text-center bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 py-2.5 rounded-lg text-sm font-bold transition-colors block"
                >
                  View All Weeks
                </Link>
              </div>
            )}

            {/* Quick Tips */}
            <div className="ed-card p-6">
              <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                <div className="p-1.5 bg-amber-50 rounded-lg">
                  <span className="text-amber-500 font-bold leading-none text-lg">💡</span>
                </div>
                Quick Tips
              </h3>
              <ul className="space-y-3 text-sm text-slate-600 font-medium">
                <li className="flex items-start gap-2">
                  <span className="text-amber-500 mt-0.5">•</span>
                  <span>Select the correct week for proper organization</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-500 mt-0.5">•</span>
                  <span>Be specific in your activity descriptions</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-500 mt-0.5">•</span>
                  <span>Sign entries to confirm accuracy</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-500 mt-0.5">•</span>
                  <span>Review recent activities below</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Recent Activities Section */}
        <div className="mt-12">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Recent Activities
              </h2>
              <p className="text-slate-500 font-medium text-sm mt-1">
                Your most recently logged activities
              </p>
            </div>
            
            <div className="flex gap-3">
              {activities && activities.length > 0 && (
                <Link
                  href="/daily_activities/all_activities"
                  className="ed-btn-primary inline-flex items-center gap-2"
                >
                  View All Activities
                  <span className="bg-indigo-500 text-white font-bold text-xs px-2 py-0.5 rounded-full border border-indigo-400">
                    {activities.length}
                  </span>
                </Link>
              )}
            </div>
          </div>

          {/* Enhanced Activity Table with Empty State */}
          {activities && activities.length > 0 ? (
            <div className="ed-card overflow-hidden">
              <ActivityTable activities={activities} />
            </div>
          ) : (
            <div className="ed-card p-12 text-center border-2 border-dashed border-slate-200">
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-5 border border-slate-100">
                <Calendar className="w-8 h-8 text-slate-400" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">
                No Activities Yet
              </h3>
              <p className="text-slate-500 font-medium mb-6 max-w-md mx-auto">
                Start logging your daily activities to track your work progress and build your logbook history.
              </p>
              {hasWeeks ? (
                <p className="text-sm font-semibold text-indigo-600 bg-indigo-50 py-2 px-4 rounded-lg inline-block">
                  Use the form above to create your first activity log.
                </p>
              ) : (
                <Link
                  href="/weeks"
                  className="ed-btn-primary inline-flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Create Week First
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}