"use client";

import { AlertTriangle, Trash2, X } from "lucide-react";
import { useEffect } from "react";

export default function DeleteConfirmation({ isOpen, onConfirm, onCancel }) {
  // Handle escape key
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape" && isOpen) {
        onCancel();
      }
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity duration-300 animate-in fade-in"
        onClick={onCancel}
        aria-hidden="true"
      />
      
      {/* Modal */}
      <div 
        className="bg-white relative w-full max-w-md p-8 rounded-2xl shadow-xl border border-slate-200 animate-in zoom-in-95 duration-200"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        {/* Close Button */}
        <button 
          onClick={onCancel}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
          aria-label="Close dialog"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex flex-col items-center text-center">
          {/* Icon */}
          <div className="w-16 h-16 bg-rose-100 rounded-full flex items-center justify-center mb-5 border-4 border-rose-50">
            <AlertTriangle className="w-8 h-8 text-rose-500" />
          </div>
          
          <h2 id="modal-title" className="text-xl font-bold text-slate-900 mb-2">
            Delete Confirmation
          </h2>
          
          <p className="text-slate-500 mb-8">
            Are you sure you want to delete this activity? This action cannot be undone and all associated data will be permanently removed.
          </p>
          
          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3 w-full">
            <button
              onClick={onCancel}
              className="flex-1 px-4 py-3 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 font-medium transition-smooth cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              className="flex-1 px-4 py-3 rounded-xl bg-red-500 hover:bg-red-600 text-white font-medium flex items-center justify-center gap-2 transition-smooth shadow-sm cursor-pointer active:scale-[0.98]"
            >
              <Trash2 className="w-4 h-4" />
              Delete Permanently
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}