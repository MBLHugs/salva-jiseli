import React from 'react';
import { Smartphone } from 'lucide-react';
import { LilyIcon } from './LilySvg';

export function WelcomeModal({ visible, onDismiss, canInstall, onInstall }) {
  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-5 bg-[#2B302C]/35 backdrop-blur-[2px]"
    >
      <div className="animate-fade-up bg-white border border-[#DCE5DF] rounded-3xl p-6 max-w-[380px] w-full shadow-xl text-center space-y-4">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#FDF6F7] border border-[#D48C94]/40 mx-auto">
          <LilyIcon className="w-10 h-10" />
        </div>

        <div className="space-y-2">
          <h2 id="welcome-modal-title" className="font-serif text-xl font-semibold text-[#2B302C]">
            Bem-vinda ao Salva Jiseli
          </h2>
          <p className="text-sm text-[#2B302C] leading-relaxed">
            Oi, Jiseli! 🌸 Salve este site na tela inicial do seu celular para usar como aplicativo
            sempre que precisar fazer referências ou citações sem esforço.
          </p>
        </div>

        <div className="bg-[#FAF8F5] border border-[#DCE5DF] rounded-2xl px-3.5 py-2.5 text-[11px] text-[#4A6B53] space-y-1 text-left">
          <p>
            <strong className="text-[#3A5A40]">iPhone (Safari):</strong> toque em{' '}
            <em>Compartilhar</em> → <em>Adicionar à Tela de Início</em>.
          </p>
          <p>
            <strong className="text-[#3A5A40]">Android (Chrome):</strong> toque no menu{' '}
            <em>⋮</em> → <em>Instalar app</em> ou <em>Adicionar à tela inicial</em>.
          </p>
        </div>

        <div className="space-y-2 pt-1">
          {canInstall && (
            <button
              type="button"
              onClick={onInstall}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-2xl bg-[#FDF6F7] hover:bg-[#F9E8EB] border border-[#D48C94] text-[#9E525C] font-semibold text-sm active:scale-[0.99] transition-all"
            >
              <Smartphone className="w-4 h-4" />
              <span>Instalar na Tela Inicial agora</span>
            </button>
          )}

          <button
            type="button"
            onClick={onDismiss}
            className="w-full inline-flex items-center justify-center py-3.5 px-5 rounded-2xl bg-[#3A5A40] hover:bg-[#314D36] active:scale-[0.99] text-white font-semibold text-sm shadow-sm transition-all"
          >
            Entendi, vamos lá!
          </button>
        </div>
      </div>
    </div>
  );
}
