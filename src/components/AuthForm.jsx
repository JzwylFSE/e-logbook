"use client";

import { useState } from "react";
import { supabase } from "../../utils/supabase/client";
import { useRouter } from "next/navigation";
import { Mail, Lock, AlertTriangle, CheckCircle2, Link2 } from "lucide-react";

export default function AuthForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState("login"); // 'login', 'signup', or 'reset'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // fallback to window.location.origin if env var missing
  const SITE_URL =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (typeof window !== "undefined" ? window.location.origin : "");

  // UPDATED: Email authentication logic
  const handleEmailAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        router.refresh();
        router.push("/"); // Redirect after login
      } else if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            // Use callback for ALL email redirects
            emailRedirectTo: `${SITE_URL}/auth/callback`,
          },
        });
        if (error) throw error;
        setMessage(
          "Check your email for verification! Once confirmed, you'll be automatically logged in."
        );
      } else if (mode === "reset") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          // Use callback for password reset too
          redirectTo: `${SITE_URL}/auth/callback`,
        });
        if (error) throw error;
        setMessage("Password reset link sent to your email!");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleOAuthLogin = async (provider) => {
    setLoading(true);
    setError("");
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${SITE_URL}/auth/callback`,
      },
    });
    if (error) {
      setError(error.message);
      setLoading(false);
    }
  };

  const handleAppleAuthLogin = async (provider) => {
    setLoading(true);
    setError("");
    const { error } = await supabase.auth.signInWithAppleAuth({
      provider,
      options: {
        redirectTo: `${SITE_URL}/auth/callback`
      }
    })
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-lg flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-rose-500 flex-shrink-0 mt-0.5" />
          <div className="text-rose-700 text-sm font-medium">{error}</div>
        </div>
      )}

      {message && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
          <div className="text-emerald-700 text-sm font-medium">{message}</div>
        </div>
      )}

      <div className="flex gap-4 mb-8">
        <button
          onClick={() => setMode("login")}
          className={`flex-1 py-3 font-semibold transition-colors cursor-pointer border-b-2 ${
            mode === "login"
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300"
          }`}
        >
          Login
        </button>
        <button
          onClick={() => setMode("signup")}
          className={`flex-1 py-3 font-semibold transition-colors cursor-pointer border-b-2 ${
            mode === "signup"
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300"
          }`}
        >
          Sign Up
        </button>
      </div>

      <form onSubmit={handleEmailAuth} className="space-y-5">
        <div>
          <label htmlFor="auth_email" className="block text-sm font-semibold text-slate-700 mb-2">Email Address</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Mail className="h-5 w-5 text-slate-400" />
            </div>
            <input
              id="auth_email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="ed-input w-full pl-10"
              placeholder="student@university.edu"
              required
            />
          </div>
        </div>

        {mode !== "reset" && (
          <div>
            <label htmlFor="auth_password" className="block text-sm font-semibold text-slate-700 mb-2">Password</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Lock className="h-5 w-5 text-slate-400" />
              </div>
              <input
                id="auth_password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="ed-input w-full pl-10"
                placeholder="••••••••"
                required
                minLength={6}
              />
            </div>
          </div>
        )}

        {mode === "login" && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setMode("reset")}
              className="text-sm text-indigo-600 hover:text-indigo-700 font-medium transition-colors cursor-pointer"
            >
              Forgot password?
            </button>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className={`w-full ed-btn-primary py-3 ${loading ? "" : "cursor-pointer"}`}
        >
          {loading
            ? "Processing..."
            : mode === "login"
            ? "Login to Account"
            : mode === "signup"
            ? "Create Account"
            : "Send Reset Link"}
        </button>

        {mode === "reset" && (
          <button
            type="button"
            onClick={() => setMode("login")}
            className="w-full py-2 px-4 text-slate-500 hover:text-slate-700 font-medium transition-colors cursor-pointer"
          >
            Back to login
          </button>
        )}
      </form>

      <div className="relative my-8">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-slate-200"></div>
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-4 bg-white text-slate-500 font-medium">Or continue with</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <button
          onClick={() => handleOAuthLogin("google")}
          disabled={loading}
          className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg border border-slate-200 transition-colors font-medium cursor-pointer ${
            loading ? "bg-slate-50 text-slate-400" : "hover:bg-slate-50 text-slate-700 hover:border-slate-300"
          }`}
        >
          <img
            src="https://www.google.com/favicon.ico"
            alt="Google"
            className="w-5 h-5"
          />
          <span>Google</span>
        </button>

        <button
          onClick={() => handleAppleAuthLogin("apple")}
          disabled={loading}
          className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg border border-slate-200 transition-colors font-medium cursor-pointer ${
            loading ? "bg-slate-50 text-slate-400" : "hover:bg-slate-50 text-slate-700 hover:border-slate-300"
          }`}
        >
          <svg className="w-5 h-5 text-slate-900" viewBox="0 0 24 24" fill="currentColor">
            <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
          </svg>
          <span>Apple</span>
        </button>
      </div>
    </div>
  );
}
