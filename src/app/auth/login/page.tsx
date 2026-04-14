"use client";

import { useState, useEffect, useRef } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Sparkles, ArrowRight, Loader2, Mail, Lock } from "lucide-react";
import { toast } from "sonner";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const emailInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    emailInputRef.current?.focus();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        toast.error(error.message || "Invalid login credentials");
      } else if (data.session) {
        toast.success("Successfully logged in!");
        // We use window.location.href to ensure a full state refresh after login
        window.location.href = "/dashboard";
      }
    } catch (err: any) {
      toast.error("An unexpected error occurred. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface flex flex-col items-center justify-center px-6 py-12 selection:bg-primary/20">
      <div className="w-full max-w-md space-y-10">
        {/* Branding */}
        <div className="text-center space-y-4">
          <Link href="/" className="inline-flex p-4 rounded-3xl bg-primary/10 mb-4 hover:scale-110 transition-transform">
            <Sparkles className="w-8 h-8 text-primary" />
          </Link>
          <h1 className="font-display text-5xl font-bold tracking-tight text-on-surface">Welcome Back.</h1>
          <p className="font-body text-on-surface-variant text-base opacity-70">Sign in to resume your financial monograph.</p>
        </div>

        {/* Form */}
        <div className="bg-surface-container-lowest p-8 md:p-10 rounded-[3rem] shadow-ambient border border-white/5 relative overflow-hidden">
          {/* Subtle accent line */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
          
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-5">
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant px-1 flex items-center gap-2">
                  <Mail className="w-3 h-3" /> Email Address
                </label>
                <input
                  ref={emailInputRef}
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-surface-container-low px-6 py-4 rounded-2xl focus:bg-surface-container-low focus:ring-2 focus:ring-primary/20 transition-all outline-none text-on-surface placeholder:opacity-20 border-0"
                  placeholder="name@example.com"
                />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-center px-1">
                  <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant flex items-center gap-2">
                    <Lock className="w-3 h-3" /> Password
                  </label>
                  <Link href="/auth/forgot-password" size="sm" className="text-[10px] uppercase font-bold tracking-widest text-primary/60 hover:text-primary transition-colors">
                    Forgot?
                  </Link>
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-surface-container-low px-6 py-4 rounded-2xl focus:bg-surface-container-low focus:ring-2 focus:ring-primary/20 transition-all outline-none text-on-surface placeholder:opacity-20 border-0"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full cta-gradient p-5 rounded-2xl text-white font-bold text-lg flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 shadow-lg mt-4"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  Sign In 
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>
        </div>

        <div className="text-center space-y-4">
          <p className="text-sm text-on-surface-variant font-medium">
            New here?{" "}
            <Link href="/auth/signup" className="text-primary font-bold hover:underline underline-offset-4">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
