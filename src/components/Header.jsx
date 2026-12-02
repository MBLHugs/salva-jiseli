import React from 'react';
import { LilyIcon } from './LilySvg';

export function Header() {
  return (
    <header className="pt-6 pb-4 px-5 text-center relative z-10">
      <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-white border border-[#DCE5DF] shadow-botanical mb-3">
        <LilyIcon className="w-9 h-9" />
      </div>
      <div className="flex items-center justify-center gap-2">
        <h1 className="font-serif text-[1.75rem] font-semibold tracking-tight text-[#2B302C] leading-tight">
          Salva Jiseli
        </h1>
      </div>
      <p className="mt-1.5 text-sm text-[#4A6B53] font-medium">
        Seu assistente de História para dias de preguiça ✨
      </p>
    </header>
  );
}
