import { createClientForServer } from "../../../utils/supabase/server";
import { redirect } from "next/navigation";
import SettingsPanel from "@/components/SettingsPanel";

export const metadata = {
  title: "Settings - E-Logbook",
  description: "Manage your profile, preferences, and account settings",
};

export default async function SettingsPage() {
  const supabase = createClientForServer();
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth")
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single()

  // Simple gradient background wrapper
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/30 dark:from-gray-900 dark:to-blue-900/20">
      <SettingsPanel user={user} profile={profile} />
    </div>
  )
}