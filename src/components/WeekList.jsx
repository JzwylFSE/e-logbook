"use client"

import { useState } from "react"
import { ArrowRight, ChevronDown, ChevronUp } from "lucide-react"

export default function WeekList({ weeks, getWeekRange }) {
  const [showAll, setShowAll] = useState(false)

  if (!weeks || weeks.length === 0) {
    return (
      <div className="bg-slate-50 p-6 rounded-lg text-center text-slate-500 border-2 border-dashed border-slate-200">
        No weeks created yet
      </div>
    )
  } 

  const visibleWeeks = showAll ? weeks : weeks.slice(0, 6)
  const hasMore = weeks.length > 6

  return (
    <div>
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white text-sm text-left">
          <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider text-xs font-semibold border-b border-slate-200">
            <tr>
              <th className="py-4 px-6">Week #</th>
              <th className="py-4 px-6">Date Range (Monday-Sunday)</th>
              <th className="py-4 px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {visibleWeeks.map((week) => {
              const weekRange = getWeekRange(week.start_date)
              return (
                <tr key={week.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="py-4 px-6 font-bold text-slate-900">
                    Week {week.week_number}
                  </td>
                  <td className="py-4 px-6 text-slate-600 font-medium">
                    {weekRange.monday} - {weekRange.sunday}
                  </td>
                  <td className="py-4 px-6 text-right">
                    <a 
                      href={`/weeks/${week.id}`}
                      className="inline-flex items-center space-x-1 text-indigo-600 font-bold hover:text-indigo-800 transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <span>View Details</span>
                      <ArrowRight className="w-4 h-4" />
                    </a>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      
      {hasMore && (
        <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex justify-center">
          <button
            onClick={() => setShowAll(!showAll)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 hover:text-indigo-600 text-slate-600 rounded-lg text-sm font-bold transition-colors cursor-pointer shadow-sm"
          >
            {showAll ? (
              <>
                <span>Show Less</span>
                <ChevronUp className="w-4 h-4" />
              </>
            ) : (
              <>
                <span>Show All Weeks ({weeks.length - 6} more)</span>
                <ChevronDown className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      )}
    </div>
  )
}