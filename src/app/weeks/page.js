"use client"

import { useEffect, useState } from "react"
import { supabase } from "../../../utils/supabase/client"
import WeekForm from "@/components/WeekForm"
import WeekList from "@/components/WeekList"
import { format, startOfWeek, addDays, isThisWeek, isSameWeek } from "date-fns"
import BackButton from "@/components/BackButton"
import { Calendar, Plus, TrendingUp, Clock, FileText, Users, Target, RefreshCw } from "lucide-react"

export default function WeeksPage() {
  const [weeks, setWeeks] = useState([])
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalWeeks: 0,
    totalActivities: 0,
    currentWeekActivities: 0,
    recentActivity: null
  })

  useEffect(() => {
    const getSession = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
      if (user) {
        await loadWeeks(user.id)
        await loadStats(user.id)
      }
      setLoading(false)
    }
    getSession()
  }, [])

  const loadWeeks = async (userId) => {
    setLoading(true)
    const { data, error } = await supabase
      .from("weeks")
      .select("*")
      .eq("user_id", userId)
      .order("start_date", { ascending: false })
    
    if (!error) {
      setWeeks(data || [])
    }
    setLoading(false)
  }

  const loadStats = async (userId) => {
    // Get total activities count
    const { count: totalActivities } = await supabase
      .from("daily_activities")
      .select("*", { count: 'exact', head: true })
      .eq("user_id", userId)

    // Get current week activities
    const currentWeekStart = startOfWeek(new Date(), { weekStartsOn: 1 })
    const { count: currentWeekActivities } = await supabase
      .from("daily_activities")
      .select("*", { count: 'exact', head: true })
      .eq("user_id", userId)
      .gte("activity_date", currentWeekStart.toISOString())

    // Get most recent activity
    const { data: recentActivity } = await supabase
      .from("daily_activities")
      .select("activity_date, nature_of_activity")
      .eq("user_id", userId)
      .order("activity_date", { ascending: false })
      .limit(1)
      .single()

    setStats({
      totalWeeks: weeks.length,
      totalActivities: totalActivities || 0,
      currentWeekActivities: currentWeekActivities || 0,
      recentActivity: recentActivity
    })
  }

  // Function to calculate week range (Monday to Sunday)
  const getWeekRange = (startDate) => {
    const monday = startOfWeek(new Date(startDate), { weekStartsOn: 1 })
    const sunday = addDays(monday, 6)
    return {
      monday: format(monday, "MMM dd, yyyy"),
      sunday: format(sunday, "MMM dd, yyyy"),
      start: monday,
      end: sunday
    }
  }

  const getCurrentWeek = () => {
    return weeks.find(week => 
      isThisWeek(new Date(week.start_date), { weekStartsOn: 1 })
    )
  }

  const handleRefresh = async () => {
    if (user) {
      setLoading(true)
      await Promise.all([loadWeeks(user.id), loadStats(user.id)])
      setLoading(false)
    }
  }

  if (loading && weeks.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50/30">
        <div className="container mx-auto p-4 max-w-6xl">
          <BackButton />
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-48 mb-6"></div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
              {[1, 2, 3].map(i => (
                <div key={i} className="bg-white rounded-xl p-6 h-32"></div>
              ))}
            </div>
            <div className="bg-white rounded-xl p-6 h-64"></div>
          </div>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50/30 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Users className="w-8 h-8 text-red-600" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Authentication Required</h2>
          <p className="text-gray-600 mb-4">Please sign in to view your weekly logs</p>
          <button
            onClick={() => window.location.href = '/auth'}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-medium transition-colors"
          >
            Sign In
          </button>
        </div>
      </div>
    )
  }

  const currentWeek = getCurrentWeek()
  const weekRange = currentWeek ? getWeekRange(currentWeek.start_date) : null

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="w-full max-w-[1600px] mx-auto p-4 md:p-6 lg:p-8">
        {/* Header Section */}
        <div className="bg-white rounded-2xl p-6 md:p-8 mb-8 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 shadow-sm border border-slate-200 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-purple-500"></div>
          <div className="flex items-center gap-4">
            <BackButton />
            <div>
              <h1 className="text-3xl font-bold text-slate-900">
                Weekly Logs
              </h1>
              <p className="text-slate-500 mt-1 font-medium">
                Organize and track your activities by week
              </p>
            </div>
          </div>
          
          <button
            onClick={handleRefresh}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 text-slate-600 font-semibold hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all disabled:opacity-50 cursor-pointer border border-slate-200"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="ed-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-500">Total Weeks</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">{stats.totalWeeks}</p>
              </div>
              <div className="p-3 bg-indigo-50 rounded-xl">
                <Calendar className="w-6 h-6 text-indigo-500" />
              </div>
            </div>
          </div>

          <div className="ed-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-500">Total Activities</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">{stats.totalActivities}</p>
              </div>
              <div className="p-3 bg-indigo-50 rounded-xl">
                <FileText className="w-6 h-6 text-indigo-500" />
              </div>
            </div>
          </div>

          <div className="ed-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-500">This Week</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">{stats.currentWeekActivities}</p>
              </div>
              <div className="p-3 bg-emerald-50 rounded-xl">
                <TrendingUp className="w-6 h-6 text-emerald-500" />
              </div>
            </div>
          </div>

          <div className="ed-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-500">Last Activity</p>
                <p className="text-sm font-bold text-slate-900 mt-1 truncate">
                  {stats.recentActivity ? 
                    format(new Date(stats.recentActivity.activity_date), "MMM dd") : 
                    "No activities"
                  }
                </p>
              </div>
              <div className="p-3 bg-amber-50 rounded-xl">
                <Clock className="w-6 h-6 text-amber-500" />
              </div>
            </div>
          </div>
        </div>

        {/* Current Week Highlight */}
        {currentWeek && (
          <div className="mb-8 p-6 bg-indigo-600 rounded-2xl text-white shadow-md">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
              <div>
                <div className="flex items-center gap-2 mb-2 text-indigo-100">
                  <Target className="w-5 h-5" />
                  <span className="font-bold">Current Week</span>
                </div>
                <h3 className="text-2xl font-bold mb-1">
                  Week {currentWeek.week_number}
                </h3>
                <p className="text-indigo-100 font-medium">
                  {weekRange.monday} - {weekRange.sunday}
                </p>
                <p className="text-indigo-200 text-sm mt-2">
                  {stats.currentWeekActivities} activities logged this week
                </p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => window.location.href = '/daily_activities'}
                  className="px-6 py-3 bg-white text-indigo-600 rounded-xl font-bold hover:bg-slate-50 transition-colors shadow-sm cursor-pointer"
                >
                  Log Activity
                </button>
                <button
                  onClick={() => window.location.href = `/weeks/${currentWeek.id}`}
                  className="px-6 py-3 border border-indigo-400 text-white rounded-xl font-bold hover:bg-indigo-500 transition-colors cursor-pointer"
                >
                  View Details
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Week Form Section */}
          <div className="xl:col-span-1">
            <WeekForm userId={user.id} onSuccess={() => {
              loadWeeks(user.id)
              loadStats(user.id)
            }} />
          </div>

          {/* Week List Section */}
          <div className="xl:col-span-2">
            <div className="ed-card overflow-hidden">
              <div className="p-6 border-b border-slate-100">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <h2 className="text-xl font-bold text-slate-900">Your Weeks</h2>
                    <p className="text-slate-500 text-sm font-medium mt-1">
                      {weeks.length} week{weeks.length !== 1 ? 's' : ''} created
                    </p>
                  </div>
                  
                  {weeks.length > 0 && (
                    <div className="flex items-center gap-2 text-sm text-slate-500 font-medium">
                      <Calendar className="w-4 h-4" />
                      <span>Sorted by most recent</span>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="p-0">
                <WeekList 
                  weeks={weeks} 
                  getWeekRange={getWeekRange}
                  loading={loading}
                />
              </div>

              {/* Empty State */}
              {weeks.length === 0 && !loading && (
                <div className="text-center py-12 px-6">
                  <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 border-2 border-dashed border-slate-200">
                    <Calendar className="w-8 h-8 text-slate-400" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">No Weeks Created</h3>
                  <p className="text-slate-500 font-medium mb-6 max-w-md mx-auto">
                    Create your first week to start organizing your daily activities and track your progress over time.
                  </p>
                  <div className="p-4 bg-indigo-50 rounded-xl max-w-md mx-auto">
                    <p className="text-indigo-800 text-sm font-medium">
                      <strong>Tip:</strong> Create weeks in chronological order to maintain a clear timeline of your activities.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Quick Tips */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-amber-50 rounded-xl">
                <span className="text-amber-500 font-bold text-xl leading-none">💡</span>
              </div>
              <h3 className="font-bold text-slate-900">Best Practices</h3>
            </div>
            <ul className="space-y-3 text-sm text-slate-600 font-medium">
              <li className="flex items-start gap-2">
                <span className="text-amber-500 mt-0.5">•</span>
                <span>Create weeks before logging daily activities</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-amber-500 mt-0.5">•</span>
                <span>Use consistent week numbering</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-amber-500 mt-0.5">•</span>
                <span>Review weekly summaries regularly</span>
              </li>
            </ul>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-emerald-50 rounded-xl">
                <span className="text-emerald-500 font-bold text-xl leading-none">🚀</span>
              </div>
              <h3 className="font-bold text-slate-900">Getting Started</h3>
            </div>
            <ul className="space-y-3 text-sm text-slate-600 font-medium">
              <li className="flex items-start gap-2">
                <span className="text-emerald-500 mt-0.5">•</span>
                <span>Create your current week first</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-500 mt-0.5">•</span>
                <span>Add past weeks for historical data</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-500 mt-0.5">•</span>
                <span>Link activities to relevant weeks</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}