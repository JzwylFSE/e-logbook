"use client";

import { Trash2, Calendar, LayoutTemplate } from "lucide-react";

export default function WorkdoneDiagramList({ diagrams, onDelete }) {
  if (!diagrams || diagrams.length === 0) {
    return (
      <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-xl p-12 text-center">
        <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
          <LayoutTemplate className="w-8 h-8 text-slate-400" />
        </div>
        <h3 className="text-lg font-bold text-slate-900 mb-2">No Diagrams Yet</h3>
        <p className="text-slate-500 mb-6 max-w-md mx-auto">
          You haven't created any work diagrams. Use the form above to draw and save your first diagram.
        </p>
      </div>
    );
  }

  const renderCanvasPaths = (paths) => {
    if (!paths || !Array.isArray(paths)) return null;

    return (
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="xMidYMid meet"
        className="w-full h-full object-contain"
      >
        {paths.map((path, i) => (
          <path
            key={i}
            d={`M ${path.paths
              .map((p) => `${(p.x / 1000) * 100} ${(p.y / 400) * 100}`)
              .join(" L ")}`}
            stroke={path.strokeColor}
            strokeWidth={path.strokeWidth / 5}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
      </svg>
    );
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {diagrams.map((diagram) => (
        <div
          key={diagram.id}
          className="ed-card overflow-hidden flex flex-col group"
        >
          {/* Header */}
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
            <div className="flex-1 min-w-0 pr-4">
              <h3 className="font-bold text-slate-900 truncate">{diagram.title}</h3>
              <p className="text-xs text-slate-500 mt-1 font-medium">
                Week {diagram.weeks?.week_number} • {new Date(diagram.created_at).toLocaleDateString('en-GB')}
              </p>
            </div>
            <button
              onClick={() => onDelete(diagram.id)}
              className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors flex-shrink-0 cursor-pointer"
              title="Delete Diagram"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
            
          {/* Optional Activity Link */}
          {diagram.activity && (
            <div className="px-4 py-3 bg-white border-b border-slate-100 flex items-start gap-2 text-sm text-slate-600">
              <Calendar className="w-4 h-4 mt-0.5 flex-shrink-0 text-indigo-500" />
              <span className="truncate">
                {diagram.activity.nature_of_activity}
              </span>
            </div>
          )}

          {/* Canvas Preview Area */}
          <div className="p-4 bg-white flex-1 min-h-[200px] flex items-center justify-center border-b border-slate-100">
            <div className="w-full h-full max-h-[250px]">
              {renderCanvasPaths(diagram.drawing_data)}
            </div>
          </div>

          {/* Footer / Description */}
          {diagram.description && (
            <div className="p-4 bg-white">
              <p className="text-sm text-slate-600 line-clamp-3">
                {diagram.description}
              </p>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
