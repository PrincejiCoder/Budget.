"use client";

import { Plus } from "lucide-react";

interface FABProps {
  onClick: () => void;
}

export function FloatingActionButton({ onClick }: FABProps) {
  return (
    <button 
      onClick={onClick}
      className="fixed bottom-32 right-8 lg:bottom-12 lg:right-12 cta-gradient p-6 rounded-full shadow-ambient text-white hover:scale-105 active:scale-95 transition-all duration-300 z-40"
    >
      <Plus className="w-8 h-8" />
    </button>
  );
}
