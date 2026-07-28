"use client";

import { useState } from "react";
import { format } from "date-fns";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useRouter } from "next/navigation";
import { createClient } from "../../utils/supabase/client";
import DeleteConfirmation from "./DeleteConfirmation";
import { Edit3, Trash2, Calendar, FileText, User, Users, ChevronUp, ChevronDown, Filter, MoreVertical, Eye, Download } from "lucide-react";

export default function ActivityTable({
  activities = [],
  sortColumn = "activity_date", 
  sortOrder = "desc",
}) {
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [activityToDelete, setActivityToDelete] = useState(null);
  const [expandedRow, setExpandedRow] = useState(null);
  const [filterType, setFilterType] = useState("all");
  const supabase = createClient();
  const router = useRouter();
  const searchParams = useSearchParams();

  // Filter activities by type
  const filteredActivities = activities.filter(activity => {
    if (filterType === "all") return true;
    if (filterType === "signed") return activity.student_signature && activity.supervisor_signature;
    if (filterType === "pending") return !activity.student_signature || !activity.supervisor_signature;
    return true;
  });

  // Client-side sort link generation
  const generateSortLink = (column) => {
    try {
      const params = new URLSearchParams(searchParams.toString());
      const newOrder = sortColumn === column && sortOrder === "desc" ? "asc" : "desc";
      params.set("sort", column);
      params.set("order", newOrder);
      return `/daily_activities/all_activities?${params.toString()}`;
    } catch (error) {
      console.error("Error generating sort link:", error);
      return "#";
    }
  };

  const renderSignature = (signature, type) => {
    if (!signature) {
      return (
        <div className="flex items-center gap-2 text-gray-400">
          <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
          <span className="text-xs">Pending</span>
        </div>
      );
    }

    let signatureUrl = signature;

    // If it's a file path (new system), get public URL
    if (signature.startsWith("student/") || signature.startsWith("supervisor/")) {
      const { data } = supabase.storage.from("signatures").getPublicUrl(signature);
      signatureUrl = data.publicUrl;
    }

    return (
      <div className="flex items-center gap-2">
        <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
        <div className="relative group">
          <img
            src={signatureUrl}
            alt={`${type} Signature`}
            className="h-8 w-auto object-contain border border-gray-200 rounded"
            onError={(e) => {
              e.target.onError = null;
              e.target.style.display = "none";
              e.target.parentElement.innerHTML = '<span class="text-gray-400 text-xs">Error</span>';
            }}
          />
          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all rounded cursor-pointer flex items-center justify-center opacity-0 group-hover:opacity-100">
            <Eye className="w-3 h-3 text-white" />
          </div>
        </div>
      </div>
    );
  };

  const getStatusBadge = (activity) => {
    const hasStudentSig = !!activity.student_signature;
    const hasSupervisorSig = !!activity.supervisor_signature;

    if (hasStudentSig && hasSupervisorSig) {
      return <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 text-xs rounded-full font-medium">Completed</span>;
    } else if (hasStudentSig) {
      return <span className="px-2.5 py-1 bg-[#0D9488]/10 text-[#0D9488] text-xs rounded-full font-medium">Student Signed</span>;
    } else {
      return <span className="px-2.5 py-1 bg-amber-100 text-amber-800 text-xs rounded-full font-medium">Pending</span>;
    }
  };

  const handleDeleteClick = (activityId) => {
    setActivityToDelete(activityId);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!activityToDelete) return;
    try {
      const { error } = await supabase
        .from("daily_activities")
        .delete()
        .eq("id", activityToDelete);

      if (error) throw error;

      setShowDeleteModal(false);
      setActivityToDelete(null);
      router.refresh();
    } catch (error) {
      console.error("Delete failed:", error);
      alert("Error deleting activity: " + error.message);
    }
  };

  const toggleRowExpand = (activityId) => {
    setExpandedRow(expandedRow === activityId ? null : activityId);
  };

  if (!activities || activities.length === 0) {
    return (
      <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-xl p-12 text-center">
        <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm border border-slate-100">
          <FileText className="w-8 h-8 text-slate-400" />
        </div>
        <h3 className="text-lg font-bold text-slate-900 mb-2">No Activities Yet</h3>
        <p className="text-slate-500 mb-6 max-w-md mx-auto">
          Start logging your daily activities to track your work progress and build your logbook history.
        </p>
        <Link
          href="/daily_activities"
          className="ed-btn-primary"
        >
          <Calendar className="w-4 h-4" />
          Log Your First Activity
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filters and Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 p-4 ed-card">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-500" />
            <span className="text-sm font-semibold text-slate-700">Filter:</span>
          </div>
          <div className="flex gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
            {[
              { key: "all", label: "All" },
              { key: "signed", label: "Completed" },
              { key: "pending", label: "Pending" }
            ].map((filter) => (
              <button
                key={filter.key}
                onClick={() => setFilterType(filter.key)}
                className={`px-3 py-1.5 text-sm rounded-md transition-colors cursor-pointer ${
                  filterType === filter.key
                    ? "bg-white text-indigo-700 shadow-sm font-semibold border border-slate-200"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-200"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>
        
        <div className="text-sm text-slate-500 font-medium">
          Showing {filteredActivities.length} of {activities.length} activities
        </div>
      </div>

      {/* Mobile Cards View */}
      <div className="block lg:hidden space-y-4">
        {filteredActivities.map((activity) => (
          <div key={activity.id} className="ed-card overflow-hidden shadow-sm">
            <div className="p-4">
              <div className="flex justify-between items-start mb-3 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-indigo-500" />
                  <span className="font-bold text-slate-900">
                    {format(new Date(activity.activity_date), "MMM dd, yyyy")}
                  </span>
                </div>
                {getStatusBadge(activity)}
              </div>

              <div className="space-y-3 mb-4">
                <div>
                  <h4 className="font-semibold text-slate-900 text-sm mb-0.5">Activity</h4>
                  <p className="text-slate-600 text-sm">{activity.nature_of_activity || activity.activity_name}</p>
                </div>
                
                <div>
                  <h4 className="font-semibold text-slate-900 text-sm mb-0.5">Week</h4>
                  <p className="text-slate-600 text-sm">
                    {activity.weeks ? `Week ${activity.weeks.week_number}` : "—"}
                  </p>
                </div>
              </div>

              <div className="flex justify-between items-center pt-3 border-t border-slate-100 bg-slate-50 -mx-4 -mb-4 px-4 pb-4">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-slate-400" />
                    {renderSignature(activity.student_signature, "student")}
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-slate-400" />
                    {renderSignature(activity.supervisor_signature, "supervisor")}
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <Link
                    href={`/daily_activities/edit/${activity.id}`}
                    className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" />
                  </Link>
                  <button
                    onClick={() => handleDeleteClick(activity.id)}
                    className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => toggleRowExpand(activity.id)}
                    className="p-2 text-slate-500 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Expandable Details */}
            {expandedRow === activity.id && (
              <div className="px-4 py-4 border-t border-slate-200 bg-slate-50">
                <h4 className="font-semibold text-slate-900 text-sm mb-2">Description</h4>
                <p className="text-slate-600 text-sm leading-relaxed">
                  {activity.description || "No description provided"}
                </p>
                {activity.weeks && (
                  <div className="mt-3 p-3 bg-white rounded-lg shadow-sm border border-slate-200">
                    <p className="text-xs text-slate-500">
                      <strong className="text-slate-900">Week Period:</strong> {new Date(activity.weeks.start_date).toLocaleDateString()} - {new Date(activity.weeks.end_date).toLocaleDateString()}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Desktop Table View */}
      <div className="hidden lg:block ed-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="py-4 px-6 text-left">
                  <Link
                    href={generateSortLink("activity_date")}
                    className="flex items-center gap-2 text-xs font-bold text-slate-700 uppercase tracking-wider hover:text-indigo-600 transition-colors group cursor-pointer"
                  >
                    <Calendar className="w-4 h-4 text-slate-400 group-hover:text-indigo-500" />
                    Date
                    {sortColumn === "activity_date" && (
                      sortOrder === "asc" ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />
                    )}
                  </Link>
                </th>
                <th className="py-4 px-6 text-left">
                  <Link
                    href={generateSortLink("nature_of_activity")}
                    className="flex items-center gap-2 text-xs font-bold text-slate-700 uppercase tracking-wider hover:text-indigo-600 transition-colors group cursor-pointer"
                  >
                    <FileText className="w-4 h-4 text-slate-400 group-hover:text-indigo-500" />
                    Activity
                    {sortColumn === "nature_of_activity" && (
                      sortOrder === "asc" ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />
                    )}
                  </Link>
                </th>
                <th className="py-4 px-6 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Description
                </th>
                <th className="py-4 px-6 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Week
                </th>
                <th className="py-4 px-6 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Status
                </th>
                <th className="py-4 px-6 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Signatures
                </th>
                <th className="py-4 px-6 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filteredActivities.map((activity) => (
                <tr 
                  key={activity.id} 
                  className="hover:bg-slate-50 transition-colors cursor-pointer group"
                  onClick={() => toggleRowExpand(activity.id)}
                >
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-slate-400 group-hover:text-indigo-500 transition-colors" />
                      <span className="font-semibold text-slate-900">
                        {format(new Date(activity.activity_date), "MMM dd, yyyy")}
                      </span>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="font-medium text-slate-800 max-w-xs">
                      {activity.nature_of_activity || activity.activity_name}
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="max-w-md">
                      <p className="text-slate-600 line-clamp-2 text-sm">
                        {activity.description || "—"}
                      </p>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="text-sm font-semibold text-slate-900 bg-slate-100 inline-block px-2.5 py-1 rounded-md border border-slate-200">
                      {activity.weeks ? `Wk ${activity.weeks.week_number}` : "—"}
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    {getStatusBadge(activity)}
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-4">
                      <div className="flex flex-col items-center gap-1">
                        <User className="w-4 h-4 text-slate-400" />
                        {renderSignature(activity.student_signature, "student")}
                      </div>
                      <div className="flex flex-col items-center gap-1">
                        <Users className="w-4 h-4 text-slate-400" />
                        {renderSignature(activity.supervisor_signature, "supervisor")}
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/daily_activities/edit/${activity.id}`}
                        className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer border border-transparent hover:border-indigo-100"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Edit3 className="w-4 h-4" />
                      </Link>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteClick(activity.id);
                        }}
                        className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer border border-transparent hover:border-rose-100"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Expanded Row Details for Desktop */}
      {expandedRow && (
        <div className="hidden lg:block ed-card p-6 animate-in slide-in-from-top-2 bg-slate-50 mt-4 border-l-4 border-l-indigo-500">
          {(() => {
            const activity = filteredActivities.find(a => a.id === expandedRow);
            if (!activity) return null;
            
            return (
              <div className="space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-2">
                      {activity.nature_of_activity || activity.activity_name}
                    </h3>
                    <p className="text-slate-600 font-medium flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-indigo-500" />
                      {format(new Date(activity.activity_date), "EEEE, MMMM dd, yyyy")}
                    </p>
                  </div>
                  {getStatusBadge(activity)}
                </div>

                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                  <h4 className="font-bold text-slate-900 mb-2">Description</h4>
                  <p className="text-slate-700 leading-relaxed">
                    {activity.description || "No description provided"}
                  </p>
                </div>

                {activity.weeks && (
                  <div className="grid grid-cols-2 gap-4 p-5 bg-white rounded-xl border border-slate-200 shadow-sm">
                    <div>
                      <h5 className="font-bold text-slate-900 text-sm mb-1 uppercase tracking-wider">Week Information</h5>
                      <p className="text-slate-700 font-medium">
                        Week {activity.weeks.week_number} • {new Date(activity.weeks.start_date).toLocaleDateString()} - {new Date(activity.weeks.end_date).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right flex justify-end items-center">
                      <Link
                        href={`/weeks/${activity.weeks.id}`}
                        className="inline-flex items-center gap-2 bg-white px-4 py-2 rounded-lg text-indigo-600 hover:text-indigo-700 border border-slate-200 hover:border-slate-300 shadow-sm transition-colors cursor-pointer text-sm font-semibold hover:bg-slate-50"
                      >
                        View Week Details
                        <ChevronUp className="w-4 h-4 transform rotate-90" />
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      )}

      <DeleteConfirmation
        isOpen={showDeleteModal}
        onConfirm={confirmDelete}
        onCancel={() => setShowDeleteModal(false)}
      />
    </div>
  );
}