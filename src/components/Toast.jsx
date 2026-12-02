import React from 'react';
import { Sparkles } from 'lucide-react';

export function Toast({ message, visible }) {
  if (!visible || !message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-24 left-0 right-0 z-40 flex justify-center px-4 pointer-events-none"
    >
      <div className="animate-fade-up inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#3A5A40] text-white text-sm font-medium shadow-lg border border-white/15">
        <Sparkles className="w-4 h-4 text-[#D9A05B] shrink-0" />
        <span>{message}</span>
      </div>
    </div>
  );
}
