import React, { useState, useMemo } from 'react';
import {
  Search,
  Sparkles,
  Copy,
  Check,
  Heart,
  Flower2,
  BookOpen,
  RefreshCw,
  SlidersHorizontal,
  X,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { CLASSIC_HISTORY_BOOKS, searchBooks } from '../utils/bookApi';
import { formatABNTReference, buildIndirectCitations } from '../utils/abnt';
import { copyText } from '../utils/clipboard';

export function QuickSearchTab({ savedBooks, onSaveBook, onNotify }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [activeBook, setActiveBook] = useState(null);
  const [classicIndex, setClassicIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const [copiedKey, setCopiedKey] = useState('');

  const abntData = useMemo(() => {
    if (!activeBook) return null;
    return formatABNTReference(activeBook);
  }, [activeBook]);

  const indirectPhrases = useMemo(() => {
    if (!activeBook) return [];
    return buildIndirectCitations(activeBook);
  }, [activeBook]);

  const currentIndirect = indirectPhrases[phraseIndex % Math.max(indirectPhrases.length, 1)] || '';

  const isAlreadySaved = useMemo(() => {
    if (!activeBook) return false;
    return savedBooks.some((b) => b.id === activeBook.id);
  }, [savedBooks, activeBook]);

  const handleSearch = async (e) => {
    e?.preventDefault();
    setErrorMsg('');
    setIsEditing(false);
    setIsLoading(true);
    try {
      const found = await searchBooks(query);
      setResults(found);
      setActiveBook(found[0]);
      setPhraseIndex(0);
    } catch (err) {
      setResults([]);
      setActiveBook(null);
      setErrorMsg(err?.message || 'Ops! Algo deu errado na busca. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClassicBook = () => {
    const book = CLASSIC_HISTORY_BOOKS[classicIndex % CLASSIC_HISTORY_BOOKS.length];
    setClassicIndex((prev) => prev + 1);
    setQuery(book.title.split(':')[0]);
    setErrorMsg('');
    setIsEditing(false);
    setResults([book]);
    setActiveBook({ ...book });
    setPhraseIndex(0);
  };

  const handleCopy = async (key, plain, html = null) => {
    const ok = await copyText(plain, html);
    if (ok) {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 1800);
      onNotify('Prontinho, Jiseli! Copiado ✨');
    } else {
      onNotify('Não foi possível copiar automaticamente. Selecione o texto.');
    }
  };

  const handleFieldChange = (field, value) => {
    setActiveBook((prev) => {
      if (!prev) return prev;
      if (field === 'authors') {
        return {
          ...prev,
          authors: value
            .split(';')
            .map((s) => s.trim())
            .filter(Boolean),
        };
      }
      return { ...prev, [field]: value };
    });
  };

  const selectResult = (book) => {
    setActiveBook({ ...book });
    setIsEditing(false);
    setPhraseIndex(0);
  };

  return (
    <div className="space-y-4 animate-fade-up">
      {/* Search Card */}
      <section className="bg-white border border-[#DCE5DF] rounded-3xl p-4 sm:p-5 shadow-botanical">
        <form onSubmit={handleSearch} className="space-y-3">
          <div className="relative">
            <Search className="w-5 h-5 text-[#4A6B53] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Digite o nome do livro, autor ou cole o ISBN..."
              aria-label="Digite o nome do livro, autor ou cole o ISBN"
              className="w-full pl-11 pr-10 py-3.5 rounded-2xl bg-[#FAF8F5] border border-[#DCE5DF] text-sm text-[#2B302C] placeholder:text-[#6E7870] focus:outline-none focus:ring-2 focus:ring-[#3A5A40]/25 focus:border-[#3A5A40] transition-all"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Limpar busca"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full text-[#6E7870] hover:text-[#2B302C] hover:bg-[#DCE5DF]/50 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-2xl bg-[#3A5A40] hover:bg-[#314D36] active:scale-[0.99] text-white font-semibold text-sm shadow-sm transition-all disabled:opacity-70"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Buscando na biblioteca...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-[#D9A05B]" />
                  <span>Gerar Referência</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleClassicBook}
              className="inline-flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl bg-[#FBF7EE] hover:bg-[#F6EEDB] border border-[#D9A05B]/45 text-[#2B302C] font-semibold text-sm active:scale-[0.99] transition-all"
            >
              <BookOpen className="w-4 h-4 text-[#D9A05B]" />
              <span>Testar com Livro Clássico</span>
            </button>
          </div>
        </form>
      </section>

      {/* Friendly Error */}
      {errorMsg && (
        <div
          role="alert"
          className="animate-fade-up bg-[#FDF6F7] border border-[#D48C94]/50 rounded-2xl p-4 flex items-start gap-3 text-sm text-[#2B302C]"
        >
          <AlertCircle className="w-5 h-5 text-[#D48C94] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold">Poxa, não achei de primeira</p>
            <p className="text-[#5C665E] leading-relaxed">{errorMsg}</p>
          </div>
        </div>
      )}

      {/* Multiple results selector */}
      {results.length > 1 && (
        <div className="space-y-1.5 px-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#4A6B53]">
            Edições encontradas ({results.length}) — toque para trocar:
          </p>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {results.map((item) => {
              const selected = activeBook?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectResult(item)}
                  className={`shrink-0 max-w-[220px] text-left px-3.5 py-2 rounded-2xl border text-xs transition-all ${
                    selected
                      ? 'bg-[#3A5A40] text-white border-[#3A5A40] shadow-sm'
                      : 'bg-white text-[#2B302C] border-[#DCE5DF] hover:border-[#4A6B53]'
                  }`}
                >
                  <p className="font-semibold truncate">{item.title}</p>
                  <p className={`truncate text-[11px] ${selected ? 'text-white/80' : 'text-[#5C665E]'}`}>
                    {item.authors?.[0] || 'Autor desconhecido'} • {item.year || 's.d.'}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Result Card */}
      {activeBook && abntData && (
        <section className="animate-fade-up bg-white border border-[#DCE5DF] rounded-3xl p-5 shadow-botanical space-y-5">
          {/* Book Meta Header */}
          <div className="flex items-start justify-between gap-3 border-b border-[#DCE5DF]/70 pb-3.5">
            <div className="space-y-1 min-w-0">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FDF6F7] text-[#B86973] border border-[#D48C94]/35">
                <Flower2 className="w-3 h-3 text-[#D48C94]" />
                {activeBook.source || 'Referência Gerada'}
              </span>
              <h2 className="font-serif text-base font-semibold text-[#2B302C] leading-snug">
                {activeBook.title}
              </h2>
              <p className="text-xs text-[#5C665E]">
                {activeBook.authors?.length ? activeBook.authors.join(', ') : 'Autor não informado'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsEditing((v) => !v)}
              className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
                isEditing
                  ? 'bg-[#3A5A40]/10 border-[#3A5A40]/30 text-[#3A5A40]'
                  : 'bg-[#FAF8F5] border-[#DCE5DF] text-[#4A6B53] hover:bg-[#DCE5DF]/40'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{isEditing ? 'Fechar' : 'Ajustar'}</span>
            </button>
          </div>

          {/* Optional Quick Edit Drawer */}
          {isEditing && (
            <div className="bg-[#FAF8F5] border border-[#DCE5DF] rounded-2xl p-3.5 space-y-2.5 animate-fade-up">
              <p className="text-xs font-medium text-[#4A6B53]">
                Faltou cidade ou editora na API? Ajuste aqui rapidinho (ou deixe como [S.l.] / [s.n.]):
              </p>
              <div className="grid grid-cols-1 gap-2">
                <input
                  type="text"
                  value={activeBook.authors?.join('; ') || ''}
                  onChange={(e) => handleFieldChange('authors', e.target.value)}
                  placeholder="Autor(es) separados por ;"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#DCE5DF] text-xs focus:outline-none focus:border-[#3A5A40]"
                />
                <input
                  type="text"
                  value={activeBook.title || ''}
                  onChange={(e) => handleFieldChange('title', e.target.value)}
                  placeholder="Título do livro"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#DCE5DF] text-xs focus:outline-none focus:border-[#3A5A40]"
                />
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={activeBook.city || ''}
                    onChange={(e) => handleFieldChange('city', e.target.value)}
                    placeholder="Local [S.l.]"
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#DCE5DF] text-xs focus:outline-none focus:border-[#3A5A40]"
                  />
                  <input
                    type="text"
                    value={activeBook.publisher || ''}
                    onChange={(e) => handleFieldChange('publisher', e.target.value)}
                    placeholder="Editora [s.n.]"
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#DCE5DF] text-xs focus:outline-none focus:border-[#3A5A40]"
                  />
                  <input
                    type="text"
                    value={activeBook.year || ''}
                    onChange={(e) => handleFieldChange('year', e.target.value)}
                    placeholder="Ano"
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#DCE5DF] text-xs focus:outline-none focus:border-[#3A5A40]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* 1. Referência ABNT */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#3A5A40]">
                1. Referência ABNT (NBR 6023)
              </span>
              {(abntData.parts.city === '[S.l.]' || abntData.parts.publisher === '[s.n.]') && (
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#FBF7EE] text-[#9B6B2B] border border-[#D9A05B]/35">
                  Regra ABNT aplicada
                </span>
              )}
            </div>

            <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#DCE5DF] font-serif text-[15px] leading-relaxed text-[#2B302C] break-words">
              {abntData.parts.authorSegment}
              <strong className="font-bold">{abntData.parts.mainTitle}</strong>
              {abntData.parts.subtitle ? `: ${abntData.parts.subtitle}` : ''}
              {abntData.parts.titlePunctuation} {abntData.parts.publicationSegment}
            </div>

            <button
              type="button"
              onClick={() => handleCopy('abnt', abntData.plain, abntData.html)}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-2xl bg-[#3A5A40] hover:bg-[#314D36] active:scale-[0.99] text-white font-semibold text-sm shadow-sm transition-all"
            >
              {copiedKey === 'abnt' ? (
                <>
                  <Check className="w-4 h-4 text-[#D9A05B]" />
                  <span>Copiado!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copiar ABNT</span>
                </>
              )}
            </button>
          </div>

          {/* 2. Citação Indireta */}
          <div className="space-y-2.5 pt-1 border-t border-[#DCE5DF]/70">
            <div className="flex items-center justify-between gap-2 pt-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#3A5A40]">
                2. Citação Indireta Pronta
              </span>
              <button
                type="button"
                onClick={() => setPhraseIndex((prev) => prev + 1)}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#4A6B53] hover:text-[#3A5A40] px-2 py-1 rounded-xl hover:bg-[#FAF8F5] transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Trocar frase</span>
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#DCE5DF] font-serif italic text-[15px] leading-relaxed text-[#2B302C]">
              {currentIndirect}
            </div>

            <button
              type="button"
              onClick={() => handleCopy('indirect', currentIndirect)}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-2xl bg-[#4A6B53] hover:bg-[#3A5A40] active:scale-[0.99] text-white font-semibold text-sm shadow-sm transition-all"
            >
              {copiedKey === 'indirect' ? (
                <>
                  <Check className="w-4 h-4 text-[#D9A05B]" />
                  <span>Copiado!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copiar Citação</span>
                </>
              )}
            </button>
          </div>

          {/* 3. Salvar no Meu Trabalho */}
          <div className="pt-1">
            <button
              type="button"
              onClick={() => onSaveBook(activeBook)}
              className={`w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-2xl font-semibold text-sm border active:scale-[0.99] transition-all ${
                isAlreadySaved
                  ? 'bg-[#FDF6F7] border-[#D48C94] text-[#9E525C]'
                  : 'bg-white hover:bg-[#FDF6F7] border-[#D48C94]/70 text-[#2B302C]'
              }`}
            >
              <Heart
                className={`w-4 h-4 text-[#D48C94] ${isAlreadySaved ? 'fill-[#D48C94]' : ''}`}
              />
              <span>
                {isAlreadySaved ? 'Salvo no Meu Trabalho ✨' : 'Salvar no Meu Trabalho'}
              </span>
            </button>
          </div>
        </section>
      )}

      {/* Helpful empty hint before first search */}
      {!activeBook && !errorMsg && !isLoading && (
        <div className="text-center px-6 py-6 text-xs text-[#5C665E] leading-relaxed">
          <p>
            Dica de ouro: se estiver com pressa, clique em{' '}
            <span className="font-semibold text-[#3A5A40]">Testar com Livro Clássico</span> para ver a
            mágica acontecer em 1 segundo.
          </p>
        </div>
      )}
    </div>
  );
}
