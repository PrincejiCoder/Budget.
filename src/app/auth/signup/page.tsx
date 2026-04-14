"use client";

import { useState, useEffect, useRef } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Sparkles, ArrowRight, Loader2, CheckCircle2, Mail, Lock, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const emailInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    emailInputRef.current?.focus();
  }, []);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters long.");
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) {
        toast.error(error.message || "Signup failed. Please try again.");
      } else {
        setIsSuccess(true);
        toast.success("Account created successfully!");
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
          <h1 className="font-display text-5xl font-bold tracking-tight text-on-surface">Join Us.</h1>
          <p className="font-body text-on-surface-variant text-base opacity-70">Begin your secure financial monograph.</p>
        </div>

        {/* Form */}
        <div className="bg-surface-container-lowest p-8 md:p-10 rounded-[3rem] shadow-ambient border border-white/5 relative overflow-hidden">
          {/* Distinct accent line for signup */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent" />
          
          {isSuccess ? (
            <div className="text-center space-y-8 py-6">
              <div className="flex justify-center">
                 <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center animate-bounce">
                    <CheckCircle2 className="w-10 h-10 text-primary" />
                 </div>
              </div>
              <div className="space-y-3">
                <h3 className="font-display text-2xl font-bold text-on-surface">Almost there.</h3>
                <p className="text-on-surface-variant text-sm font-medium leading-relaxed px-4">
                  We've sent a verification link to <span className="text-on-surface font-bold">{email}</span>. Please verify to begin your journey.
                </p>
              </div>
              <Link href="/auth/login" className="inline-block w-full cta-gradient p-5 rounded-2xl text-white font-bold text-lg shadow-lg">
                Proceed to Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSignup} className="space-y-6">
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
                  <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant px-1 flex items-center gap-2">
                    <Lock className="w-3 h-3" /> Create Password
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-surface-container-low px-6 py-4 rounded-2xl focus:bg-surface-container-low focus:ring-2 focus:ring-primary/20 transition-all outline-none text-on-surface placeholder:opacity-20 border-0"
                    placeholder="••••••••"
                  />
                  <div className="flex items-center gap-2 px-1 pt-1">
                    <ShieldCheck className={cn("w-3 h-3 transition-colors", password.length >= 6 ? "text-emerald-500" : "text-on-surface-variant/30")} />
                    <span className="text-[8px] uppercase font-bold tracking-widest text-on-surface-variant/40">Min. 6 characters</span>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full border-2 border-primary/20 hover:bg-primary/5 p-5 rounded-2xl text-on-surface font-bold text-lg flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 mt-4 group"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    Create Account 
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </form>
          )}
        </div>

        <div className="text-center">
          <p className="text-sm text-on-surface-variant font-medium">
            Already a member?{" "}
            <Link href="/auth/login" className="text-primary font-bold hover:underline underline-offset-4">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
