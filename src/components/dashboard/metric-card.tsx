"use client";

import { cn } from "@/lib/utils";
import { useCurrency } from "@/context/currency-context";

interface MetricCardProps {
  label: string;
  value: number;
  variant?: "primary" | "surface";
  className?: string;
  compact?: boolean; // New prop
}

export function MetricCard({ label, value, variant = "surface", className, compact }: MetricCardProps) {
  const { format } = useCurrency();

  return (
    <div className={cn(
      "p-10 rounded-[3rem] flex flex-col gap-8 transition-all duration-500 hover:shadow-ambient group",
      variant === "primary" 
        ? "cta-gradient text-white" 
        : "bg-surface-container-low text-on-surface border border-white/5",
      compact ? "p-6 lg:p-10 gap-6" : "p-10",
      className
    )}>
      <span className={cn(
        "text-[10px] uppercase font-bold tracking-[0.4em]",
        variant === "primary" ? "text-white/60" : "text-on-surface-variant"
      )}>
        {label}
      </span>
      <div 
        className={cn(
            "font-display font-bold tracking-tighter transition-transform group-hover:scale-105 origin-left whitespace-nowrap",
            compact ? "text-2xl sm:text-3xl lg:text-4xl" : "text-4xl sm:text-5xl lg:text-6xl"
        )}
        title={format(value)}
      >
        {format(value)}
      </div>
    </div>
  );
}
