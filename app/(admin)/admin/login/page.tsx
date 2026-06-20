"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, Mail, Lock, AlertCircle, ArrowRight, Eye, EyeOff } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isSupabase, setIsSupabase] = useState(false);

  useEffect(() => {
    const supabaseConfigured =
      process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_URL !== "https://your-project-id.supabase.co" &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY !== "your-supabase-anon-key";
    setIsSupabase(!!supabaseConfigured);
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setError(null);
    setLoading(true);

    if (isSupabase) {
      try {
        const supabase = createClient();
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;
        router.push("/admin/dashboard");
      } catch (err: any) {
        setError(err.message || "Invalid login credentials");
        setLoading(false);
      }
    } else {
      // Local Bypass Simulation
      if (email === "fareeda@ferella.com" && password === "saad123") {
        if (typeof window !== "undefined") {
          localStorage.setItem("farella_admin_logged_in", "true");
        }
        router.push("/admin/dashboard");
      } else {
        setError("Invalid credentials. Please use the correct admin email and password.");
        setLoading(false);
      }
    }
  };

  return (
    <div className="min-h-screen bg-luxury-black flex items-center justify-center px-6 py-12 relative overflow-hidden">
      {/* Background radial highlight */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-luxury-gold/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="w-full max-w-md bg-luxury-dark border luxury-border rounded-lg p-8 space-y-8 relative z-10">
        {/* Branding header */}
        <div className="text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-luxury-gold/10 border border-luxury-gold/30 flex items-center justify-center text-luxury-gold mx-auto">
            <Sparkles size={22} />
          </div>
          <div>
            <h1 className="font-serif text-2xl text-luxury-text font-light tracking-wide">Maison Farella</h1>
            <p className="text-xs text-luxury-gold uppercase tracking-widest font-bold">Admin Login</p>
          </div>
        </div>


        {/* Error message */}
        {error && (
          <div className="p-3.5 bg-red-500/10 border border-red-500/30 rounded text-red-400 text-xs flex gap-2.5 items-start">
            <AlertCircle size={16} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-5">
          {/* Email input */}
          <div className="space-y-1.5">
            <label className="text-[11px] uppercase tracking-wider text-luxury-muted font-bold block">
              Email Address
            </label>
            <div className="relative">
              <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-luxury-muted" />
              <input
                type="email"
                required
                placeholder="email@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-luxury-grey text-sm text-luxury-text pl-10 pr-4 py-2.5 rounded border border-luxury-grey/80 focus:border-luxury-gold/50 focus:outline-none transition-colors"
              />
            </div>
          </div>

          {/* Password input */}
          <div className="space-y-1.5">
            <label className="text-[11px] uppercase tracking-wider text-luxury-muted font-bold block">
              Password
            </label>
            <div className="relative">
              <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-luxury-muted" />
              <input
                type={showPassword ? "text" : "password"}
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-luxury-grey text-sm text-luxury-text pl-10 pr-10 py-2.5 rounded border border-luxury-grey/80 focus:border-luxury-gold/50 focus:outline-none transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-luxury-muted hover:text-luxury-text transition-colors"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-3 bg-luxury-gold text-luxury-black hover:bg-luxury-gold-hover disabled:opacity-50 transition-all font-bold uppercase tracking-widest text-xs rounded"
          >
            <span>{loading ? "Loading..." : "Sign In"}</span>
            {!loading && <ArrowRight size={14} />}
          </button>
        </form>
      </div>
    </div>
  );
}
