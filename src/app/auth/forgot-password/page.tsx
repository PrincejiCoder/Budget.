"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import { Sparkles, ArrowLeft, Loader2, Mail, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/reset-password`,
      });

      if (error) {
        toast.error(error.message);
      } else {
        setIsSent(true);
        toast.success("Password reset link sent!");
      }
    } catch (err) {
      toast.error("An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface flex flex-col items-center justify-center px-6 py-12 selection:bg-primary/20">
      <div className="w-full max-w-md space-y-10">
        <div className="text-center space-y-4">
          <Link href="/auth/login" className="inline-flex p-4 rounded-3xl bg-surface-container-low mb-4 hover:scale-110 transition-transform">
            <ArrowLeft className="w-6 h-6 text-on-surface" />
          </Link>
          <h1 className="font-display text-4xl font-bold tracking-tight text-on-surface">Forgot Password.</h1>
          <p className="font-body text-on-surface-variant text-base opacity-70">Enter your email and we'll help you back in.</p>
        </div>

        <div className="bg-surface-container-lowest p-8 md:p-10 rounded-[3rem] shadow-ambient border border-white/5 relative overflow-hidden">
          {isSent ? (
            <div className="text-center space-y-8 py-6">
              <div className="flex justify-center">
                 <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
                    <CheckCircle2 className="w-10 h-10 text-primary" />
                 </div>
              </div>
              <div className="space-y-3">
                <h3 className="font-display text-2xl font-bold text-on-surface">Check your inbox.</h3>
                <p className="text-on-surface-variant text-sm font-medium leading-relaxed">
                  We've sent a reset link to <span className="text-on-surface font-bold">{email}</span>.
                </p>
              </div>
              <Link href="/auth/login" className="inline-block w-full bg-surface-container-low p-5 rounded-2xl text-on-surface font-bold text-lg">
                Return to Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleReset} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant px-1 flex items-center gap-2">
                  <Mail className="w-3 h-3" /> Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-surface-container-low px-6 py-4 rounded-2xl focus:bg-surface-container-low focus:ring-2 focus:ring-primary/20 transition-all outline-none text-on-surface placeholder:opacity-20 border-0"
                  placeholder="name@example.com"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full cta-gradient p-5 rounded-2xl text-white font-bold text-lg flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 shadow-lg mt-4"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Send Reset Link"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
