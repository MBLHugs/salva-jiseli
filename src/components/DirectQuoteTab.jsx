import React, { useState, useEffect, useMemo } from 'react';
import { Copy, Check, BookOpen, Sparkles, Eraser } from 'lucide-react';
import { formatAuthorsABNT, formatDirectCitations } from '../utils/abnt';
import { copyText } from '../utils/clipboard';

export function DirectQuoteTab({ savedBooks, selectedBookId, onSelectBookId, onNotify }) {
  const [authorUpper, setAuthorUpper] = useState('BLOCH');
  const [year, setYear] = useState('2001');
  const [page, setPage] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [copiedType, setCopiedType] = useState('');

  useEffect(() => {
    if (!selectedBookId) return;
    const found = savedBooks.find((b) => b.id === selectedBookId);
    if (found) {
      const info = formatAuthorsABNT(found.authors);
      setAuthorUpper(info.citationSurnameUpper || 'AUTOR');
      setYear(found.year || 's.d.');
    }
  }, [selectedBookId, savedBooks]);

  const handleBookSelect = (e) => {
    const id = e.target.value;
    onSelectBookId(id);
    if (!id) return;
    const found = savedBooks.find((b) => b.id === id);
    if (found) {
      const info = formatAuthorsABNT(found.authors);
      setAuthorUpper(info.citationSurnameUpper || 'AUTOR');
      setYear(found.year || 's.d.');
    }
  };

  const formatted = useMemo(
    () => formatDirectCitations({ excerpt, authorUpper, year, page }),
    [excerpt, authorUpper, year, page]
  );

  const handleCopy = async (type, plain, html = null) => {
    if (!plain) return;
    const ok = await copyText(plain, html);
    if (ok) {
      setCopiedType(type);
      setTimeout(() => setCopiedType(''), 1800);
      onNotify('Prontinho, Jiseli! Copiado ✨');
    }
  };

  const sampleExcerpt =
    'A história é a ciência dos homens no tempo, onde cada documento ganha vida quando sabemos interrogá-lo.';
  const previewShort =
    formatted.shortPlain ||
    `"${sampleExcerpt}" (${authorUpper || 'BLOCH'}, ${year || '2001'}, p. ${page || '54'}).`;
  const previewLong =
    formatted.longPlain ||
    `${sampleExcerpt} O passado não muda, mas o nosso olhar sobre as fontes e os vestígios deixados pelas sociedades humanas transforma continuamente a compreensão histórica. (${
      authorUpper || 'BLOCH'
    }, ${year || '2001'}, p. ${page || '54'})`;

  const hasText = Boolean(formatted.cleaned);

  return (
    <div className="space-y-4 animate-fade-up">
      {/* Inputs Card */}
      <section className="bg-white border border-[#DCE5DF] rounded-3xl p-4 sm:p-5 shadow-botanical space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#D9A05B]" />
            <h2 className="font-serif text-base font-semibold text-[#2B302C]">
              Modo Preguiça: Citação Direta
            </h2>
          </div>
          {excerpt && (
            <button
              type="button"
              onClick={() => setExcerpt('')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#5C665E] hover:text-[#2B302C] px-2 py-1 rounded-xl hover:bg-[#FAF8F5]"
            >
              <Eraser className="w-3.5 h-3.5" />
              <span>Limpar</span>
            </button>
          )}
        </div>

        {/* Saved book quick picker */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-[#4A6B53]">
            Escolher um livro salvo (preenche Autor e Ano sozinho)
          </label>
          <div className="relative">
            <BookOpen className="w-4 h-4 text-[#4A6B53] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={selectedBookId}
              onChange={handleBookSelect}
              className="w-full pl-10 pr-4 py-3 rounded-2xl bg-[#FAF8F5] border border-[#DCE5DF] text-sm text-[#2B302C] focus:outline-none focus:ring-2 focus:ring-[#3A5A40]/25 focus:border-[#3A5A40]"
            >
              <option value="">
                {savedBooks.length > 0
                  ? 'Selecione um livro do Meu Trabalho...'
                  : 'Nenhum livro salvo ainda (preencha abaixo se quiser)'}
              </option>
              {savedBooks.map((book) => {
                const info = formatAuthorsABNT(book.authors);
                return (
                  <option key={book.id} value={book.id}>
                    {info.citationSurnameTitle} ({book.year || 's.d.'}) — {book.title}
                  </option>
                );
              })}
            </select>
          </div>
        </div>

        {/* Compact Author / Year / Page row */}
        <div className="grid grid-cols-12 gap-2.5">
          <div className="col-span-6">
            <label className="block text-[11px] font-semibold text-[#5C665E] mb-1">
              Sobrenome (ABNT)
            </label>
            <input
              type="text"
              value={authorUpper}
              onChange={(e) => setAuthorUpper(e.target.value)}
              placeholder="BLOCH"
              className="w-full px-3 py-2.5 rounded-2xl bg-[#FAF8F5] border border-[#DCE5DF] text-sm uppercase font-medium text-[#2B302C] focus:outline-none focus:border-[#3A5A40]"
            />
          </div>
          <div className="col-span-3">
            <label className="block text-[11px] font-semibold text-[#5C665E] mb-1">Ano</label>
            <input
              type="text"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              placeholder="2001"
              className="w-full px-3 py-2.5 rounded-2xl bg-[#FAF8F5] border border-[#DCE5DF] text-sm text-[#2B302C] focus:outline-none focus:border-[#3A5A40]"
            />
          </div>
          <div className="col-span-3">
            <label className="block text-[11px] font-semibold text-[#5C665E] mb-1">
              Página
            </label>
            <input
              type="text"
              value={page}
              onChange={(e) => setPage(e.target.value)}
              placeholder="Número da página"
              aria-label="Número da página"
              className="w-full px-3 py-2.5 rounded-2xl bg-[#FAF8F5] border border-[#DCE5DF] text-sm text-[#2B302C] placeholder:text-[#6E7870]/70 focus:outline-none focus:border-[#3A5A40]"
            />
          </div>
        </div>

        {/* Excerpt textarea */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-[#4A6B53]">Trecho original</label>
            {hasText && (
              <span className="text-[11px] text-[#5C665E]">
                {formatted.cleaned.length} caracteres • quebras de PDF limpas
              </span>
            )}
          </div>
          <textarea
            rows={4}
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            placeholder="Cole aqui o trecho do livro ou PDF"
            aria-label="Cole aqui o trecho do livro ou PDF"
            className="w-full p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#DCE5DF] text-sm leading-relaxed text-[#2B302C] placeholder:text-[#6E7870] focus:outline-none focus:ring-2 focus:ring-[#3A5A40]/25 focus:border-[#3A5A40] resize-y"
          />
        </div>
      </section>

      {/* Citação Curta */}
      <section className="bg-white border border-[#DCE5DF] rounded-3xl p-4 sm:p-5 shadow-botanical space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#3A5A40]">
              Citação Curta (até 3 linhas)
            </h3>
            <p className="text-[11px] text-[#5C665E]">Vai entre aspas, direto no seu parágrafo</p>
          </div>
          {hasText && !formatted.isLongRecommended && (
            <span className="shrink-0 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#FBF7EE] text-[#9B6B2B] border border-[#D9A05B]/45">
              Recomendada ✨
            </span>
          )}
        </div>

        <div
          className={`p-4 rounded-2xl bg-[#FAF8F5] border border-[#DCE5DF] font-serif text-[15px] leading-relaxed ${
            hasText ? 'text-[#2B302C]' : 'text-[#6E7870] italic'
          }`}
        >
          {previewShort}
        </div>

        <button
          type="button"
          disabled={!hasText}
          onClick={() => handleCopy('short', formatted.shortPlain)}
          className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-2xl bg-[#3A5A40] hover:bg-[#314D36] active:scale-[0.99] text-white font-semibold text-sm shadow-sm transition-all disabled:opacity-45 disabled:pointer-events-none"
        >
          {copiedType === 'short' ? (
            <>
              <Check className="w-4 h-4 text-[#D9A05B]" />
              <span>Copiado!</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" />
              <span>Copiar Formatado</span>
            </>
          )}
        </button>
      </section>

      {/* Citação Longa */}
      <section className="bg-white border border-[#DCE5DF] rounded-3xl p-4 sm:p-5 shadow-botanical space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#3A5A40]">
              Citação Longa (mais de 3 linhas)
            </h3>
            <p className="text-[11px] text-[#5C665E]">
              Recuo de 4cm, sem aspas, fonte menor e espaçamento simples
            </p>
          </div>
          {hasText && formatted.isLongRecommended && (
            <span className="shrink-0 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#FBF7EE] text-[#9B6B2B] border border-[#D9A05B]/45">
              Recomendada ✨
            </span>
          )}
        </div>

        <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#DCE5DF]">
          <div className="pl-8 sm:pl-14 border-l-2 border-[#D48C94]/50">
            <p
              className={`font-serif text-[12px] leading-[1.35] text-justify ${
                hasText ? 'text-[#2B302C]' : 'text-[#6E7870] italic'
              }`}
            >
              {previewLong}
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={!hasText}
          onClick={() => handleCopy('long', formatted.longPlain, formatted.longHtml)}
          className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-2xl bg-[#4A6B53] hover:bg-[#3A5A40] active:scale-[0.99] text-white font-semibold text-sm shadow-sm transition-all disabled:opacity-45 disabled:pointer-events-none"
        >
          {copiedType === 'long' ? (
            <>
              <Check className="w-4 h-4 text-[#D9A05B]" />
              <span>Copiado!</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" />
              <span>Copiar Formatado</span>
            </>
          )}
        </button>
      </section>
    </div>
  );
}
