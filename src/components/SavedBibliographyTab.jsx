import React, { useMemo, useState } from 'react';
import { Copy, Check, Trash2, Quote, Search, ArrowDownAZ } from 'lucide-react';
import { formatABNTReference, sortBooksABNT } from '../utils/abnt';
import { copyText } from '../utils/clipboard';
import { LilyIcon } from './LilySvg';

export function SavedBibliographyTab({
  savedBooks,
  onRemoveBook,
  onUseForQuote,
  onGoToSearch,
  onNotify,
}) {
  const [copiedAll, setCopiedAll] = useState(false);
  const [copiedId, setCopiedId] = useState('');

  const sortedItems = useMemo(() => {
    return sortBooksABNT(savedBooks).map((book) => ({
      book,
      abnt: formatABNTReference(book),
    }));
  }, [savedBooks]);

  const handleCopyAll = async () => {
    if (sortedItems.length === 0) return;
    const plainAll = sortedItems.map((item) => item.abnt.plain).join('\n\n');
    const htmlAll = sortedItems.map((item) => item.abnt.html).join('');
    const ok = await copyText(plainAll, htmlAll);
    if (ok) {
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 1800);
      onNotify('Prontinho, Jiseli! Copiado ✨');
    }
  };

  const handleCopyOne = async (id, abnt) => {
    const ok = await copyText(abnt.plain, abnt.html);
    if (ok) {
      setCopiedId(id);
      setTimeout(() => setCopiedId(''), 1800);
      onNotify('Prontinho, Jiseli! Copiado ✨');
    }
  };

  if (sortedItems.length === 0) {
    return (
      <section className="animate-fade-up bg-white border border-[#DCE5DF] rounded-3xl p-8 text-center shadow-botanical space-y-4">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#FDF6F7] border border-[#D48C94]/40 mx-auto">
          <LilyIcon className="w-10 h-10" />
        </div>
        <div className="space-y-1.5">
          <h2 className="font-serif text-lg font-semibold text-[#2B302C]">
            Sua bibliografia ainda está vazia
          </h2>
          <p className="text-sm text-[#5C665E] leading-relaxed max-w-xs mx-auto">
            Busque um livro na tela inicial e toque em{' '}
            <span className="font-semibold text-[#3A5A40]">Salvar no Meu Trabalho</span> para montar
            suas referências em ordem alfabética automática.
          </p>
        </div>
        <button
          type="button"
          onClick={onGoToSearch}
          className="inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-2xl bg-[#3A5A40] hover:bg-[#314D36] text-white font-semibold text-sm shadow-sm active:scale-[0.99] transition-all"
        >
          <Search className="w-4 h-4" />
          <span>Buscar Primeiro Livro</span>
        </button>
      </section>
    );
  }

  return (
    <div className="space-y-4 animate-fade-up">
      {/* Top Action Banner */}
      <section className="bg-white border border-[#DCE5DF] rounded-3xl p-4 sm:p-5 shadow-botanical space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-base font-semibold text-[#2B302C]">
              Bibliografia do Trabalho
            </h2>
            <p className="text-xs text-[#4A6B53] inline-flex items-center gap-1 mt-0.5">
              <ArrowDownAZ className="w-3.5 h-3.5 text-[#D48C94]" />
              <span>
                {sortedItems.length}{' '}
                {sortedItems.length === 1 ? 'referência ordenada' : 'referências ordenadas'} de A–Z
              </span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCopyAll}
          className="w-full inline-flex items-center justify-center gap-2 py-4 px-5 rounded-2xl bg-[#3A5A40] hover:bg-[#314D36] active:scale-[0.99] text-white font-semibold text-sm shadow-sm transition-all"
        >
          {copiedAll ? (
            <>
              <Check className="w-4 h-4 text-[#D9A05B]" />
              <span>Bibliografia Copiada!</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" />
              <span>Copiar Bibliografia Completa</span>
            </>
          )}
        </button>
      </section>

      {/* Alphabetical List */}
      <div className="space-y-3">
        {sortedItems.map(({ book, abnt }) => (
          <article
            key={book.id}
            className="bg-white border border-[#DCE5DF] rounded-3xl p-4 shadow-botanical space-y-3"
          >
            <p className="font-serif text-[14.5px] leading-relaxed text-[#2B302C] break-words">
              {abnt.parts.authorSegment}
              <strong className="font-bold">{abnt.parts.mainTitle}</strong>
              {abnt.parts.subtitle ? `: ${abnt.parts.subtitle}` : ''}
              {abnt.parts.titlePunctuation} {abnt.parts.publicationSegment}
            </p>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => handleCopyOne(book.id, abnt)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-2xl bg-[#FAF8F5] hover:bg-[#DCE5DF]/50 border border-[#DCE5DF] text-xs font-semibold text-[#3A5A40] transition-colors"
              >
                {copiedId === book.id ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#D9A05B]" />
                    <span>Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copiar</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onUseForQuote(book.id)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-2xl bg-[#FBF7EE] hover:bg-[#F6EEDB] border border-[#D9A05B]/40 text-xs font-semibold text-[#2B302C] transition-colors"
              >
                <Quote className="w-3.5 h-3.5 text-[#D9A05B]" />
                <span>Citar Trecho</span>
              </button>

              <button
                type="button"
                onClick={() => onRemoveBook(book.id)}
                aria-label={`Remover ${book.title}`}
                className="inline-flex items-center justify-center p-2.5 rounded-2xl bg-[#FDF6F7] hover:bg-[#F9E8EB] border border-[#D48C94]/40 text-[#B86973] transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
