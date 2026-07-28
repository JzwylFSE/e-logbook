"use client"

import { useState } from "react"
import { supabase } from "../../utils/supabase/client"
import { useRouter } from "next/navigation"
import { startOfWeek, addDays, format } from "date-fns"
import { CheckCircle2, AlertTriangle } from "lucide-react"

export default function WeekForm({ userId, onSuccess }) {
  const router = useRouter()
  const [weekNumber, setWeekNumber] = useState("")
  const [startDate, setStartDate] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState("")

  // Calculate default week (current week Monday to Sunday)
  const calculateDefaultWeek = () => {
    const today = new Date()
    const monday = startOfWeek(today, { weekStartsOn: 1 })
    const sunday = addDays(monday, 6)
    return {
      start: format(monday, "yyyy-MM-dd"),
      end: format(sunday, "yyyy-MM-dd")
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError("")

    if (!weekNumber || !startDate) {
      setError("Please fill all fields")
      setIsSubmitting(false)
      return
    }

    try {
      const defaultWeek = calculateDefaultWeek()
      const start = startDate || defaultWeek.start
      const end = format(addDays(new Date(start), 6), "yyyy-MM-dd")

      const { error } = await supabase
        .from("weeks")
        .insert([{
          user_id: userId,
          week_number: weekNumber,
          start_date: start,
          end_date: end
        }])

      if (error) throw error

      setWeekNumber("")
      setStartDate("")
      onSuccess?.()
      router.refresh()
    } catch (err) {
      setError(err.message)
      console.error("Error creating week:", err)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="ed-card p-8 mb-8">
      <div className="border-b border-slate-200 pb-5 mb-6">
        <h2 className="text-xl font-bold text-slate-900">Add New Academic Week</h2>
        <p className="text-sm text-slate-500 mt-1">Define a new weekly period for logging your activities.</p>
      </div>
      
      {error && (
        <div className="mb-6 p-4 bg-rose-50 border border-rose-200 rounded-lg flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
          <div className="text-rose-700 text-sm font-medium">{error}</div>
        </div>
      )}
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="weekNumber" className="block text-sm font-semibold text-slate-700 mb-2">Week Number</label>
          <input
            id="weekNumber"
            type="number"
            value={weekNumber}
            onChange={(e) => setWeekNumber(e.target.value)}
            className="ed-input w-full"
            placeholder="e.g., 1"
            required
            min="1"
          />
        </div>
        
        <div>
          <label htmlFor="startDate" className="block text-sm font-semibold text-slate-700 mb-2">Start Date (Monday)</label>
          <input
            id="startDate"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="ed-input w-full"
            required
          />
          <p className="text-xs text-slate-500 mt-2 flex items-start gap-1.5 font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
            <span>Select a Monday. The system will automatically calculate the full week ending on Sunday.</span>
          </p>
        </div>

        <div className="pt-4 border-t border-slate-200">
          <button
            type="submit"
            disabled={isSubmitting}
            className={`w-full sm:w-auto ed-btn-primary ${
              isSubmitting ? "" : "cursor-pointer"
            }`}
          >
            {isSubmitting ? "Creating Week..." : "Create Week"}
          </button>
        </div>
      </form>
    </div>
  )
}