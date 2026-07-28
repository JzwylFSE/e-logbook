"use client";

import { useState, useEffect } from "react";
import { supabase } from "../../utils/supabase/client";
import { useRouter } from "next/navigation";
import Image from "next/image";
import BackButton from "./BackButton";
import {
  User,
  Settings,
  Sun,
  Moon,
  Zap,
  Camera,
  Lock,
  Key,
  Trash2,
  LogOut,
  ClipboardList,
  Link2,
  Mail,
  MessageCircle,
  Shield,
  Download,
  Eye,
  AlertTriangle,
  CheckCircle2,
  Info,
  Bell,
  BellRing,
  RefreshCw,
} from "lucide-react";

export default function SettingsPanel({ user, profile }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [formData, setFormData] = useState({
    full_name: profile?.full_name || "",
    avatar_url: "",
    email: user.email || "",
    theme: "light",
    notifications: {
      activity: true,
      reminders: false,
      updates: true,
    },
    accent_color: "teal",
    high_contrast: false,
  });

  // Enhanced avatar loading with error handling
  useEffect(() => {
    async function loadSignedUrl() {
      if (profile?.avatar_url) {
        try {
          const { data, error } = await supabase.storage
            .from("avatars")
            .createSignedUrl(profile.avatar_url, 60 * 60);
          if (!error && data?.signedUrl) {
            setFormData((prev) => ({
              ...prev,
              avatar_url: data.signedUrl,
            }));
          }
        } catch (err) {
          console.error("Error loading avatar:", err);
        }
      }
    }
    loadSignedUrl();
  }, [profile?.avatar_url]);

  // Load all preferences
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme") || "light";
    const savedNotifications = JSON.parse(localStorage.getItem("notifications") || "{}");
    const savedAccentColor = localStorage.getItem("accent_color") || "teal";
    const savedHighContrast = localStorage.getItem("high_contrast") === "true";

    setFormData(prev => ({
      ...prev,
      theme: savedTheme,
      notifications: { ...prev.notifications, ...savedNotifications },
      accent_color: savedAccentColor,
      high_contrast: savedHighContrast,
    }));

    // Apply theme immediately
    document.documentElement.classList.toggle("dark", savedTheme === "dark");
    document.documentElement.classList.toggle("high-contrast", savedHighContrast);
    document.documentElement.setAttribute("data-accent", savedAccentColor);
  }, []);

  const handleLogout = async () => {
    if (!confirm("Are you sure you want to sign out?")) return;
    
    setLoading(true);
    const { error } = await supabase.auth.signOut();
    if (error) {
      setError(error.message);
    } else {
      router.push("/auth");
      router.refresh();
    }
    setLoading(false);
  };

  // Enhanced profile update with validation
  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    // Validation
    if (!formData.full_name.trim()) {
      setError("Full name is required");
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from("profiles")
        .update({
          full_name: formData.full_name.trim(),
        })
        .eq("id", user.id)
        .select();

      if (error) throw error;
      setSuccess("Profile updated successfully!");
      router.refresh(); // Update across app
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Enhanced theme handler with instant preview
  const handleThemeChange = (theme) => {
    setFormData(prev => ({ ...prev, theme }));
    localStorage.setItem("theme", theme);
    document.documentElement.classList.toggle("dark", theme === "dark");
  };

  // New: Accent color handler
  const handleAccentColorChange = (color) => {
    setFormData(prev => ({ ...prev, accent_color: color }));
    localStorage.setItem("accent_color", color);
    document.documentElement.setAttribute("data-accent", color);
  };

  // New: High contrast toggle
  const handleHighContrastChange = (enabled) => {
    setFormData(prev => ({ ...prev, high_contrast: enabled }));
    localStorage.setItem("high_contrast", enabled.toString());
    document.documentElement.classList.toggle("high-contrast", enabled);
  };

  // New: Notification toggle
  const handleNotificationChange = (key, value) => {
    const newNotifications = { ...formData.notifications, [key]: value };
    setFormData(prev => ({ ...prev, notifications: newNotifications }));
    localStorage.setItem("notifications", JSON.stringify(newNotifications));
  };

  // Enhanced avatar upload with cropping preview (basic implementation)
  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Basic validation
    if (!file.type.startsWith('image/')) {
      setError("Please select an image file");
      return;
    }
    if (file.size > 5 * 1024 * 1024) { // 5MB limit
      setError("Image must be smaller than 5MB");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      // Create preview (basic - consider react-easy-crop for advanced cropping)
      const reader = new FileReader();
      reader.onload = async (e) => {
        const imageUrl = e.target.result;
        
        // For now, proceed with upload. Consider adding cropping interface here
        await uploadAvatar(file);
      };
      reader.readAsDataURL(file);
    } catch (err) {
      setError("Failed to process image");
      setLoading(false);
    }
  };

  const uploadAvatar = async (file) => {
    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `avatar.${fileExt}`;
      const filePath = `${user.id}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data, error: signedError } = await supabase.storage
        .from("avatars")
        .createSignedUrl(filePath, 60 * 60 * 24); // 24 hours

      if (signedError) throw signedError;

      const { error: updateError } = await supabase
        .from("profiles")
        .update({ avatar_url: filePath })
        .eq("id", user.id);

      if (updateError) throw updateError;

      setFormData(prev => ({ ...prev, avatar_url: data.signedUrl }));
      setSuccess("Avatar updated successfully!");
      router.refresh();
    } catch (err) {
      setError(err.message || "Failed to upload avatar");
    } finally {
      setLoading(false);
    }
  };

  // Password strength meter component
  const PasswordStrengthMeter = ({ password }) => {
    // Basic implementation - enhance with zxcvbn for better strength checking
    const getStrength = (pass) => {
      if (!pass) return 0;
      if (pass.length < 6) return 1;
      if (pass.length < 8) return 2;
      if (pass.length < 10) return 3;
      return 4;
    };

    const strength = getStrength(password);
    const colors = ["bg-red-500", "bg-orange-500", "bg-yellow-500", "bg-[#0D9488]", "bg-emerald-500"];
    const labels = ["Very Weak", "Weak", "Fair", "Good", "Strong"];

    return (
      <div className="mt-2">
        <div className="flex space-x-1 mb-1">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className={`h-1 flex-1 rounded transition-colors ${
                i <= strength + 1 ? colors[strength] : "bg-gray-200"
              }`}
            />
          ))}
        </div>
        <p className="text-xs text-[#5F7A76]">{labels[strength]}</p>
      </div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-6">
      <div className="bg-white rounded-2xl p-6 md:p-8 mb-8 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 shadow-sm border border-slate-200 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-purple-500"></div>
        <div className="flex items-center gap-4">
          <BackButton />
          <div>
            <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
              <Settings className="w-8 h-8 text-indigo-500" />
              Settings
            </h1>
            <p className="text-slate-500 mt-1 font-medium">Manage your profile, preferences, and account settings</p>
          </div>
        </div>
      </div>

      {/* Enhanced Alert System */}
      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start space-x-3">
          <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-red-800 font-medium">Error</p>
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        </div>
      )}

      {success && (
        <div className="mb-4 p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-start space-x-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-emerald-800 font-medium">Success</p>
            <p className="text-emerald-600 text-sm">{success}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Profile & Preferences */}
        <div className="lg:col-span-2 space-y-6">
          {/* Enhanced Profile Section */}
          <section className="ed-card p-6">
            <h2 className="text-xl font-bold mb-6 flex items-center space-x-2 text-slate-900 border-b border-slate-100 pb-4">
              <User className="w-5 h-5 text-indigo-500" />
              <span>Profile Information</span>
            </h2>

            <div className="flex items-center space-x-6 mb-8">
              <div className="relative group">
                {loading ? (
                  <div className="w-20 h-20 rounded-full bg-slate-100 animate-pulse" />
                ) : (
                  <>
                    <Image
                      src={
                        formData.avatar_url ||
                        `https://ui-avatars.com/api/?name=${encodeURIComponent(
                          formData.full_name || user.email
                        )}&background=4f46e5&color=fff&size=128`
                      }
                      alt="Avatar"
                      className="w-20 h-20 rounded-full object-cover border-2 border-slate-200"
                      width={80}
                      height={80}
                    />
                    <label className="absolute inset-0 bg-black/60 rounded-full flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-all cursor-pointer text-white text-xs">
                      <Camera className="w-5 h-5 mb-1" />
                      <span>Change</span>
                      <input
                        type="file"
                        className="hidden"
                        accept="image/*"
                        onChange={handleAvatarUpload}
                        disabled={loading}
                      />
                    </label>
                  </>
                )}
              </div>
              <div>
                <p className="font-bold text-slate-900 text-lg">
                  {formData.full_name || "Add your name"}
                </p>
                <p className="text-slate-500 font-medium">
                  {user.email}
                </p>
                <p className="text-xs text-slate-400 mt-2 flex items-center space-x-1">
                  <Camera className="w-3 h-3" />
                  <span>Click avatar to change</span>
                </p>
              </div>
            </div>

            <form onSubmit={handleUpdateProfile} className="space-y-5">
              <div>
                <label htmlFor="full_name" className="block text-sm font-semibold mb-2 text-slate-700">
                  Full Name *
                </label>
                <input
                  id="full_name"
                  type="text"
                  value={formData.full_name}
                  onChange={(e) =>
                    setFormData({ ...formData, full_name: e.target.value })
                  }
                  className="ed-input w-full"
                  placeholder="Enter your full name"
                  required
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-semibold mb-2 text-slate-700">
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  value={formData.email}
                  readOnly
                  className="ed-input w-full bg-slate-50 text-slate-500 cursor-not-allowed border-slate-200"
                />
                <p className="text-xs text-slate-500 mt-2 flex items-center space-x-1">
                  <Info className="w-3 h-3" />
                  <span>
                    {user.app_metadata.provider === 'google' 
                      ? "Email managed by Google - contact support for changes"
                      : "Contact support to change email address"
                    }
                  </span>
                </p>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading || !formData.full_name.trim()}
                  className={`ed-btn-primary ${
                    loading || !formData.full_name.trim()
                      ? "opacity-70 cursor-not-allowed"
                      : "cursor-pointer"
                  }`}
                >
                  {loading ? (
                    <span className="flex items-center space-x-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Saving...</span>
                    </span>
                  ) : (
                    "Save Profile Changes"
                  )}
                </button>
              </div>
            </form>
          </section>

          {/* Enhanced App Preferences Section */}
          <section className="ed-card p-6">
            <h2 className="text-xl font-bold mb-6 flex items-center space-x-2 text-slate-900 border-b border-slate-100 pb-4">
              <Settings className="w-5 h-5 text-indigo-500" />
              <span>App Preferences</span>
            </h2>

            <div className="space-y-6">
              {/* Theme Selection */}
              <div>
                <label className="block text-sm font-semibold mb-3 text-slate-700">
                  Theme
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { id: "light", label: "Light", icon: Sun },
                    { id: "dark", label: "Dark", icon: Moon },
                    { id: "auto", label: "Auto", icon: Zap },
                  ].map((themeOption) => (
                    <button
                      key={themeOption.id}
                      type="button"
                      onClick={() => handleThemeChange(themeOption.id)}
                      className={`p-4 rounded-xl border-2 text-left transition-all duration-200 cursor-pointer ${
                        formData.theme === themeOption.id
                          ? "border-indigo-600 bg-indigo-50"
                          : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <themeOption.icon className={`w-5 h-5 mb-2 ${formData.theme === themeOption.id ? 'text-indigo-600' : 'text-slate-400'}`} />
                      <div className="font-bold text-sm text-slate-900">{themeOption.label}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Accent Color */}
              <div>
                <label className="block text-sm font-semibold mb-3 text-slate-700">
                  Accent Color
                </label>
                <div className="flex space-x-3">
                  {[
                    { name: "indigo", color: "bg-indigo-600" },
                    { name: "teal", color: "bg-teal-600" },
                    { name: "rose", color: "bg-rose-600" },
                    { name: "amber", color: "bg-amber-600" },
                    { name: "emerald", color: "bg-emerald-600" },
                  ].map((item) => (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => handleAccentColorChange(item.name)}
                      className={`w-10 h-10 rounded-full border-2 ${
                        formData.accent_color === item.name
                          ? "border-slate-900 scale-110 shadow-sm"
                          : "border-transparent"
                      } ${item.color} hover:scale-105 transition-transform cursor-pointer`}
                      title={item.name.charAt(0).toUpperCase() + item.name.slice(1)}
                    />
                  ))}
                </div>
              </div>

              {/* Accessibility */}
              <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-xl">
                <div>
                  <div className="font-bold text-slate-900">
                    High Contrast Mode
                  </div>
                  <div className="text-sm text-slate-500 font-medium">
                    Enhanced visibility for better readability
                  </div>
                </div>
                <button
                  onClick={() => handleHighContrastChange(!formData.high_contrast)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                    formData.high_contrast ? "bg-indigo-600" : "bg-slate-300"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform shadow-sm ${
                      formData.high_contrast ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>

              {/* Notifications */}
              <div className="space-y-3">
                <h3 className="font-bold text-slate-900 flex items-center gap-2 mb-4">
                  <Bell className="w-5 h-5 text-indigo-500" />
                  Notifications
                </h3>
                {[
                  { key: "activity", label: "Activity Notifications", description: "Get notified for new activities", icon: BellRing },
                  { key: "reminders", label: "Daily Reminders", description: "Receive daily log reminders", icon: RefreshCw },
                  { key: "updates", label: "Update Alerts", description: "App updates and new features", icon: Zap },
                ].map((notif) => (
                  <div key={notif.key} className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-xl">
                    <div className="flex items-center gap-3">
                      <notif.icon className="w-5 h-5 text-slate-400" />
                      <div>
                        <div className="font-bold text-slate-900 text-sm">
                          {notif.label}
                        </div>
                        <div className="text-xs text-slate-500 font-medium mt-0.5">
                          {notif.description}
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => handleNotificationChange(notif.key, !formData.notifications[notif.key])}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                        formData.notifications[notif.key] ? "bg-indigo-600" : "bg-slate-300"
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform shadow-sm ${
                          formData.notifications[notif.key] ? "translate-x-6" : "translate-x-1"
                        }`}
                      />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* Right Column - Account Actions & Info */}
        <div className="space-y-6">
          {/* Enhanced Account Actions */}
          <section className="ed-card p-6">
            <h2 className="text-xl font-bold mb-4 flex items-center space-x-2 text-slate-900 border-b border-slate-100 pb-4">
              <Lock className="w-5 h-5 text-indigo-500" />
              <span>Account Actions</span>
            </h2>

            <div className="space-y-3">
              <button
                onClick={() => router.push("/settings/password")}
                className="w-full text-left p-4 rounded-xl border border-slate-200 hover:border-indigo-200 hover:bg-indigo-50 transition-colors duration-200 flex items-center space-x-3 group cursor-pointer"
              >
                <Key className="w-5 h-5 text-indigo-500 group-hover:text-indigo-600" />
                <div>
                  <div className="font-bold text-slate-900 group-hover:text-indigo-900">
                    Change Password
                  </div>
                  <div className="text-xs text-slate-500 font-medium">
                    Update your password
                  </div>
                </div>
              </button>

              <button
                onClick={() => router.push("/settings/delete")}
                className="w-full text-left p-4 rounded-xl border border-rose-200 hover:bg-rose-50 hover:border-rose-300 transition-colors duration-200 flex items-center space-x-3 group text-rose-600 cursor-pointer"
              >
                <Trash2 className="w-5 h-5" />
                <div>
                  <div className="font-bold">
                    Delete Account
                  </div>
                  <div className="text-xs opacity-75 font-medium">
                    Permanently remove your account
                  </div>
                </div>
              </button>

              <button
                onClick={handleLogout}
                disabled={loading}
                className="w-full text-left p-4 rounded-xl border border-slate-200 hover:bg-slate-50 hover:border-slate-300 transition-colors duration-200 flex items-center space-x-3 group text-slate-600 cursor-pointer mt-4"
              >
                <LogOut className="w-5 h-5 text-slate-400 group-hover:text-slate-600" />
                <div>
                  <div className="font-bold text-slate-900">
                    Sign Out
                  </div>
                  <div className="text-xs font-medium">
                    {user.email}
                  </div>
                </div>
              </button>
            </div>
          </section>

          {/* Enhanced Account Information */}
          <section className="ed-card p-6">
            <h2 className="text-xl font-bold mb-4 flex items-center space-x-2 text-slate-900 border-b border-slate-100 pb-4">
              <ClipboardList className="w-5 h-5 text-indigo-500" />
              <span>Account Information</span>
            </h2>

            <div className="space-y-4 text-sm">
              <div className="flex justify-between items-center py-2 border-b border-slate-100">
                <span className="text-slate-500 font-semibold">Member Since</span>
                <span className="font-bold text-slate-900">
                  {new Date(user.created_at).toLocaleDateString()}
                </span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-slate-100">
                <span className="text-slate-500 font-semibold">Last Login</span>
                <span className="font-bold text-slate-900">
                  {new Date(user.last_sign_in_at).toLocaleDateString()}
                </span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-slate-100">
                <span className="text-slate-500 font-semibold">Login Method</span>
                <span className="font-bold text-slate-900 capitalize flex items-center space-x-1">
                  <span>
                    {user.app_metadata.provider === 'google' ? <Link2 className="w-4 h-4 inline text-slate-400" /> : <Mail className="w-4 h-4 inline text-slate-400" />}
                  </span>
                  <span>{user.app_metadata.provider || "email"}</span>
                </span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-slate-500 font-semibold">User ID</span>
                <span className="font-mono text-xs text-slate-400 bg-slate-50 px-2 py-1 rounded border border-slate-100 truncate max-w-[120px]">
                  {user.id.slice(0, 8)}...
                </span>
              </div>
            </div>

            {/* Support Section */}
            <div className="mt-6 pt-4 border-t border-slate-100">
              <button
                onClick={() => window.open('mailto:support@elogbook.com', '_blank')}
                className="w-full p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors duration-200 flex items-center justify-center space-x-2 text-slate-600 font-bold cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 text-slate-400" />
                <span>Contact Support</span>
              </button>
            </div>
          </section>

          {/* Privacy & Data Section */}
          <section className="ed-card p-6">
            <h2 className="text-xl font-bold mb-4 flex items-center space-x-2 text-slate-900 border-b border-slate-100 pb-4">
              <Shield className="w-5 h-5 text-indigo-500" />
              <span>Privacy & Data</span>
            </h2>

            <div className="space-y-3">
              <button
                onClick={() => router.push("/settings/export")}
                className="w-full text-left p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors duration-200 flex items-center space-x-3 cursor-pointer"
              >
                <Download className="w-4 h-4 text-indigo-500" />
                <span className="text-slate-700 font-bold">Export My Data</span>
              </button>
              <button
                onClick={() => router.push("/settings/privacy")}
                className="w-full text-left p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors duration-200 flex items-center space-x-3 cursor-pointer"
              >
                <Eye className="w-4 h-4 text-indigo-500" />
                <span className="text-slate-700 font-bold">Privacy Settings</span>
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}