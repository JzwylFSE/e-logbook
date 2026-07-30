"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "../../utils/supabase/client";
import {
  Calendar,
  FileText,
  BarChart3,
  TrendingUp,
  Zap,
  LayoutDashboard,
  Settings,
  LogOut,
  Menu,
  X,
  CheckCircle2,
  BookOpen
} from "lucide-react";

export default function Sidebar({ avatarUrl, fullName, email, weeklyStats, onLogout }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    if (typeof onLogout === "function") {
      onLogout();
    }
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error("Logout error:", error);
    } else {
      router.push("/auth");
      router.refresh();
    }
  };

  const navItems = [
    {
      href: "/",
      label: "Student Dashboard",
      icon: LayoutDashboard,
    },
    {
      href: "/weeks",
      label: "Weekly Logs",
      icon: Calendar,
    },
    {
      href: "/daily_activities",
      label: "Daily Activity",
      icon: FileText,
    },
    {
      href: "/workdone_diagram",
      label: "Work Diagrams",
      icon: BarChart3,
    },
  ];

  return (
    <>
      {/* Mobile Topbar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-white px-4 py-3 flex items-center justify-between border-b border-slate-200 shadow-sm">
        <Link href="/" className="flex items-center gap-2 flex-shrink-0">
          <BookOpen className="w-6 h-6 text-indigo-600" />
          <span className="font-bold text-lg text-slate-900 truncate tracking-tight">E-Logbook</span>
        </Link>

        <div className="flex items-center gap-3">
          <button
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className={`p-2 rounded-lg transition-all duration-300 cursor-pointer ${
              open ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            <div className="relative w-5 h-5 flex items-center justify-center">
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </div>
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <div className={`lg:hidden fixed inset-0 z-50 transition-all duration-300 ease-in-out ${open ? "opacity-100 visible" : "opacity-0 invisible"}`}>
        <div
          className={`absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}
          onClick={() => setOpen(false)}
          onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
          tabIndex={-1}
          aria-hidden="true"
        />

        <div className={`absolute left-0 top-0 bottom-0 w-80 max-w-[85vw] bg-white shadow-xl transform transition-transform duration-300 ease-out ${open ? "translate-x-0" : "-translate-x-full"} flex flex-col`}>
          <div className="flex items-center justify-between p-4 border-b border-slate-200">
            <Link href="/" className="flex items-center gap-2" onClick={() => setOpen(false)}>
              <BookOpen className="w-6 h-6 text-indigo-600" />
              <span className="font-bold text-lg text-slate-900 tracking-tight">E-Logbook</span>
            </Link>
            <button onClick={() => setOpen(false)} className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto p-4">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 px-3">Logbook Menu</div>
            <div className="space-y-1">
              {navItems.map((item) => {
                const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-colors cursor-pointer group ${
                      isActive ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-50 hover:text-indigo-600"
                    }`}
                  >
                    <item.icon className={`w-5 h-5 transition-colors ${isActive ? "text-indigo-600" : "text-slate-400 group-hover:text-indigo-600"}`} />
                    <span className="flex-1">{item.label}</span>
                  </Link>
                )
              })}
            </div>

            <div className="mt-8 mb-4">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Weekly Progress</h4>
                <div className="flex items-center gap-2 text-sm text-slate-700 font-medium">
                  <TrendingUp className="w-4 h-4 text-indigo-600" />
                  <span>{weeklyStats?.hoursLogged || 0} hours logged</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-700 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>{weeklyStats?.tasksCompleted || 0} tasks completed</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-1.5 mt-2">
                  <div className="bg-indigo-600 h-1.5 rounded-full" style={{ width: `${Math.min(((weeklyStats?.hoursLogged || 0) / 40) * 100, 100)}%` }}></div>
                </div>
              </div>
            </div>
          </nav>

          <div className="p-4 border-t border-slate-200 bg-slate-50">
            <Link href="/settings" className="flex items-center gap-3 group mb-4" onClick={() => setOpen(false)}>
              <div className="relative">
                <Image
                  src={avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName || email)}&background=4F46E5&color=fff&size=128`}
                  alt="Avatar"
                  className="w-10 h-10 rounded-full object-cover border border-slate-200 bg-white shadow-sm flex-shrink-0"
                  width={40}
                  height={40}
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm text-slate-900 truncate">{fullName || "Student Profile"}</div>
                <div className="text-xs text-slate-500 truncate">{email}</div>
              </div>
            </Link>
            
            <div className="flex items-center justify-between text-sm px-1">
              <Link href="/settings" className="text-slate-600 hover:text-indigo-600 transition-colors flex items-center gap-2 cursor-pointer font-medium" onClick={() => setOpen(false)}>
                <Settings className="w-4 h-4" />Settings
              </Link>
              <button onClick={handleLogout} className="text-rose-600 hover:text-rose-700 transition-colors flex items-center gap-2 cursor-pointer font-medium">
                <LogOut className="w-4 h-4" />Sign Out
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-72 bg-white border-r border-slate-200 h-screen sticky top-0">
        <div className="p-6 pb-2">
          <Link href="/" className="flex items-center gap-2 mb-8 cursor-pointer">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center flex-shrink-0">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl text-slate-900 tracking-tight">E-Logbook</span>
          </Link>

          <nav className="space-y-1">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 px-3">Logbook Menu</div>
            {navItems.map((item) => {
              const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
              return (
                <Link 
                  key={item.href}
                  href={item.href} 
                  className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 cursor-pointer font-bold group ${
                    isActive ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-50 hover:text-indigo-600"
                  }`}
                >
                  <item.icon className={`w-5 h-5 transition-colors ${isActive ? "text-indigo-600" : "text-slate-400 group-hover:text-indigo-600"}`} />
                  <span>{item.label}</span>
                </Link>
              )
            })}
          </nav>
        </div>

        <div className="px-6 py-4">
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Weekly Progress</h4>
            <div className="flex items-center gap-2 text-sm text-slate-700 font-medium">
              <TrendingUp className="w-4 h-4 text-indigo-600" />
              <span>{weeklyStats?.hoursLogged || 0} hours logged</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-700 font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>{weeklyStats?.tasksCompleted || 0} tasks completed</span>
            </div>
            <div className="w-full bg-slate-200 rounded-full h-1.5 mt-2">
              <div className="bg-indigo-600 h-1.5 rounded-full" style={{ width: `${Math.min(((weeklyStats?.hoursLogged || 0) / 40) * 100, 100)}%` }}></div>
            </div>
          </div>
        </div>

        <div className="mt-auto p-6 border-t border-slate-200">
          <div className="flex items-center gap-3 p-2 rounded-xl cursor-pointer hover:bg-slate-50 transition-colors" onClick={() => window.location.href = '/settings'}>
            <Image
              src={avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName || email)}&background=4F46E5&color=fff&size=128`}
              alt="Avatar"
              className="w-10 h-10 rounded-full object-cover border border-slate-200 bg-white flex-shrink-0"
              width={40}
              height={40}
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-slate-900 truncate">{fullName || "Student Profile"}</p>
              <p className="text-xs text-slate-500 truncate">{email}</p>
            </div>
          </div>
          <div className="flex items-center justify-between text-sm px-2 mt-4">
            <Link href="/settings" className="text-slate-600 hover:text-indigo-600 transition-colors flex items-center gap-2 cursor-pointer font-medium">
              <Settings className="w-4 h-4" />Settings
            </Link>
            <button onClick={handleLogout} className="text-rose-600 hover:text-rose-700 transition-colors flex items-center gap-2 cursor-pointer font-medium">
              <LogOut className="w-4 h-4" />Sign Out
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}