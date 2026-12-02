import React from 'react';
import { Search, Quote, BookMarked } from 'lucide-react';

const TABS = [
  { id: 'search', label: 'Busca Rápida', Icon: Search },
  { id: 'quote', label: 'Citação Direta', Icon: Quote },
  { id: 'saved', label: 'Meus Salvos', Icon: BookMarked },
];

export function BottomNav({ activeTab, onChangeTab, savedCount }) {
  return (
    <nav
      aria-label="Navegação principal"
      className="fixed bottom-0 left-0 right-0 z-30 flex justify-center pointer-events-none"
    >
      <div className="w-full max-w-[480px] pointer-events-auto bg-white/95 backdrop-blur-md border-t border-[#DCE5DF] px-3 pt-2 bottom-nav-safe shadow-[0_-6px_24px_-6px_rgba(58,90,64,0.08)]">
        <div className="grid grid-cols-3 gap-1.5">
          {TABS.map(({ id, label, Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onChangeTab(id)}
                className={`relative flex flex-col items-center justify-center gap-1 py-2 px-2 rounded-2xl transition-all duration-200 active:scale-[0.97] ${
                  isActive
                    ? 'bg-[#3A5A40]/10 text-[#3A5A40] font-semibold'
                    : 'text-[#5C665E] hover:bg-[#FAF8F5] hover:text-[#2B302C] font-medium'
                }`}
              >
                <div className="relative">
                  <Icon
                    className={`w-5 h-5 transition-transform duration-200 ${
                      isActive ? 'scale-105 text-[#3A5A40]' : ''
                    }`}
                    strokeWidth={isActive ? 2.25 : 1.9}
                  />
                  {id === 'saved' && savedCount > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#D48C94] text-white text-[10px] font-bold flex items-center justify-center shadow-sm">
                      {savedCount > 99 ? '99+' : savedCount}
                    </span>
                  )}
                </div>
                <span className="text-[11px] leading-none tracking-tight">{label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
