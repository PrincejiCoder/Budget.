import Link from "next/link";
import { Sparkles, ArrowRight, ShieldCheck } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-surface flex flex-col items-center justify-center px-6 selection:bg-primary/30">
      <div className="w-full max-w-5xl text-center space-y-16">
        <div className="flex justify-center">
            <div className="inline-flex p-4 rounded-3xl bg-primary/10 mb-8 items-center gap-3">
              <Sparkles className="w-8 h-8 text-primary" />
              <span className="text-[10px] uppercase font-bold tracking-[0.3em] text-primary pr-2">Obsidian Budget</span>
            </div>
        </div>
        
        <h1 className="font-display text-7xl lg:text-[10rem] font-bold tracking-tighter leading-[0.85] text-on-surface">
          Budgeting<br/>
          <span className="text-primary italic">Refined.</span>
        </h1>
        
        <p className="max-w-2xl mx-auto text-on-surface-variant text-xl lg:text-2xl leading-relaxed font-body">
          A professional-grade financial monograph for tracking assets, expenses, and growth in absolute silence.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-6 pt-12">
          <Link 
            href="/auth/signup" 
            className="w-full sm:w-auto cta-gradient px-16 py-7 rounded-full text-white font-bold text-lg flex items-center justify-center gap-3 hover:scale-105 transition-all shadow-ambient active:scale-95 group"
          >
            Create Your Account
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
          
          <Link 
            href="/auth/login" 
            className="w-full sm:w-auto bg-surface-container-high px-16 py-7 rounded-full text-on-surface font-bold text-lg border border-white/10 hover:bg-surface-container-highest transition-all"
          >
            Sign In
          </Link>
        </div>

        <div className="pt-32 opacity-20 flex flex-wrap justify-center gap-12 text-[10px] uppercase font-bold tracking-[0.5em]">
          <div className="flex items-center gap-2 italic">Secure</div>
          <div className="flex items-center gap-2 italic">Persistent</div>
          <div className="flex items-center gap-2 italic">Private</div>
        </div>
      </div>
    </div>
  );
}
