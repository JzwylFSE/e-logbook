"use client"

import { useRouter } from "next/navigation"
import { ArrowLeft } from "lucide-react"

export default function BackButton({ className = "", label = "Back", variant = "light" }) {
  const router = useRouter()
  
  const baseClasses = "inline-flex items-center gap-2 px-3 py-1.5 rounded-lg font-bold text-sm transition-colors shadow-sm cursor-pointer"
  
  const lightClasses = "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-indigo-600"
  
  const darkClasses = "bg-slate-800 border border-slate-600 text-white hover:bg-slate-700 hover:text-indigo-300"
  
  const variantClasses = variant === "dark" ? darkClasses : lightClasses

  return (
    <button
      onClick={() => router.back()}
      className={`${baseClasses} ${variantClasses} ${className}`}
    >
      <ArrowLeft className="w-4 h-4" />
      <span>{label}</span>
    </button>
  )
}
