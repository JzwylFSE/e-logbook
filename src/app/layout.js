import "./globals.css";
import React from "react";
import { Plus_Jakarta_Sans } from "next/font/google";
import Sidebar from "../components/Sidebar";
import { createClientForServer } from "../../utils/supabase/server";
import { SpeedInsights } from "@vercel/speed-insights/next";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
  variable: "--font-plus-jakarta",
});

export const metadata = {
  title: "E-logbook",
  description: "An E-logbook application to record my IT activities",
};

export default async function RootLayout({ children }) {
  const supabase = createClientForServer();

  // server-side fetch of user & profile so sidebar persists and has data
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let profile = null;
  let avatarUrl = "";
  let weeklyStats = { hoursLogged: 0, tasksCompleted: 0 };

  if (user) {
    const { data: p, error } = await supabase
      .from("profiles")
      .select("avatar_url, full_name, email")
      .eq("id", user.id)
      .single();

    if (!error && p) {
      profile = p;
      if (p.avatar_url) {
        try {
          const { data } = await supabase.storage
            .from("avatars")
            .createSignedUrl(p.avatar_url, 60 * 60);
          avatarUrl = data?.signedUrl || "";
        } catch (err) {
          console.error("createSignedUrl error in layout:", err);
          avatarUrl = "";
        }
      }
    }

    // Fetch weekly stats
    const { data: currentWeek } = await supabase
      .from("weeks")
      .select("id")
      .eq("user_id", user.id)
      .order("start_date", { ascending: false })
      .limit(1)
      .single();

    if (currentWeek) {
      const { data: weekActivities } = await supabase
        .from("daily_activities")
        .select("hours_logged")
        .eq("week_id", currentWeek.id);
        
      if (weekActivities) {
        weeklyStats.tasksCompleted = weekActivities.length;
        weeklyStats.hoursLogged = weekActivities.reduce((sum, act) => sum + (Number(act.hours_logged) || 0), 0);
      }
    }
  }

  return (
    <html lang="en">
      <body className={`${plusJakartaSans.variable} font-[family-name:var(--font-plus-jakarta)] bg-slate-50 text-slate-900 min-h-screen antialiased`}>
        <SpeedInsights />
        <div className="flex min-h-screen">
          {/* Sidebar (client component) receives server-side data */}
          {user && (
            <Sidebar
              avatarUrl={avatarUrl}
              fullName={profile?.full_name}
              email={profile?.email || user?.email}
              weeklyStats={weeklyStats}
            />
          )}

          {/* Main content area */}
          {/* add top padding on small screens to account for fixed mobile topbar */}
          <main className="flex-1 p-6 pt-16 lg:pt-6">{children}</main>
        </div>
      </body>
    </html>
  );
}
