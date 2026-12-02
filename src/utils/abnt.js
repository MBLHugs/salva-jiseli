const AGNOMES = new Set([
  'FILHO',
  'FILHA',
  'NETO',
  'NETA',
  'SOBRINHO',
  'SOBRINHA',
  'JÚNIOR',
  'JUNIOR',
  'SEGUNDO',
  'TERCEIRO',
]);

const PARTICLES = new Set([
  'de',
  'da',
  'do',
  'dos',
  'das',
  'e',
  'del',
  'della',
  'di',
  'du',
  'la',
  'le',
  'van',
  'von',
]);

export function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function toTitleCaseWord(word) {
  if (!word) return '';
  return word.charAt(0).toLocaleUpperCase('pt-BR') + word.slice(1).toLocaleLowerCase('pt-BR');
}

function toTitleCaseSurname(surname) {
  return surname
    .trim()
    .split(/\s+/)
    .map((part) => (PARTICLES.has(part.toLowerCase()) ? part.toLowerCase() : toTitleCaseWord(part)))
    .join(' ');
}

/**
 * Parses an author string into ABNT NBR 6023 inverted format (SOBRENOME, Nome).
 * Handles already-inverted names, Portuguese particles, and Brazilian agnomes.
 */
export function parseAuthorName(rawAuthor) {
  const cleaned = String(rawAuthor || '').replace(/\s+/g, ' ').trim();
  if (!cleaned) {
    return {
      abnt: '',
      surnameUpper: 'AUTOR',
      surnameTitle: 'Autor',
    };
  }

  if (cleaned.includes(',')) {
    const [rawSurname, ...rest] = cleaned.split(',');
    const surname = rawSurname.trim();
    const given = rest.join(',').trim();
    const surnameUpper = surname.toLocaleUpperCase('pt-BR');
    const surnameTitle = toTitleCaseSurname(surname);
    return {
      abnt: given ? `${surnameUpper}, ${given}` : surnameUpper,
      surnameUpper,
      surnameTitle,
    };
  }

  const parts = cleaned.split(' ').filter(Boolean);
  if (parts.length === 1) {
    const surnameUpper = parts[0].toLocaleUpperCase('pt-BR');
    return {
      abnt: surnameUpper,
      surnameUpper,
      surnameTitle: toTitleCaseSurname(parts[0]),
    };
  }

  const lastUpper = parts[parts.length - 1].toLocaleUpperCase('pt-BR');
  let surnameTokens;
  let givenTokens;

  if (AGNOMES.has(lastUpper) && parts.length >= 3) {
    surnameTokens = parts.slice(-2);
    givenTokens = parts.slice(0, -2);
  } else {
    surnameTokens = [parts[parts.length - 1]];
    givenTokens = parts.slice(0, -1);
  }

  const surname = surnameTokens.join(' ');
  const given = givenTokens.join(' ');
  const surnameUpper = surname.toLocaleUpperCase('pt-BR');
  const surnameTitle = toTitleCaseSurname(surname);

  return {
    abnt: given ? `${surnameUpper}, ${given}` : surnameUpper,
    surnameUpper,
    surnameTitle,
  };
}

/**
 * Formats an array of authors according to ABNT NBR 6023 (up to 3 authors separated by '; ', >3 uses 'et al.').
 */
export function formatAuthorsABNT(authorsInput) {
  const list = Array.isArray(authorsInput)
    ? authorsInput.map((a) => String(a || '').trim()).filter(Boolean)
    : String(authorsInput || '')
        .split(/;|\s+e\s+(?=[A-ZÁÀÂÃÉÊÍÓÔÕÚÇ])/g)
        .map((a) => a.trim())
        .filter(Boolean);

  if (list.length === 0) {
    return {
      abnt: '',
      citationSurnameTitle: 'Autor',
      citationSurnameUpper: 'AUTOR',
      sortKey: 'zzz',
    };
  }

  const parsed = list.map(parseAuthorName);
  let abnt = '';
  let citationSurnameTitle = '';
  let citationSurnameUpper = '';

  if (parsed.length > 3) {
    abnt = `${parsed[0].abnt} et al.`;
    citationSurnameTitle = `${parsed[0].surnameTitle} et al.`;
    citationSurnameUpper = `${parsed[0].surnameUpper} et al.`;
  } else {
    abnt = parsed.map((p) => p.abnt).join('; ');
    if (parsed.length === 1) {
      citationSurnameTitle = parsed[0].surnameTitle;
      citationSurnameUpper = parsed[0].surnameUpper;
    } else if (parsed.length === 2) {
      citationSurnameTitle = `${parsed[0].surnameTitle} e ${parsed[1].surnameTitle}`;
      citationSurnameUpper = `${parsed[0].surnameUpper}; ${parsed[1].surnameUpper}`;
    } else {
      citationSurnameTitle = `${parsed[0].surnameTitle}, ${parsed[1].surnameTitle} e ${parsed[2].surnameTitle}`;
      citationSurnameUpper = parsed.map((p) => p.surnameUpper).join('; ');
    }
  }

  return {
    abnt,
    citationSurnameTitle,
    citationSurnameUpper,
    sortKey: parsed[0].surnameUpper,
  };
}

export function splitTitleSubtitle(rawTitle = '', rawSubtitle = '') {
  const title = String(rawTitle || '').replace(/\s+/g, ' ').trim();
  const subtitle = String(rawSubtitle || '').replace(/\s+/g, ' ').trim();

  if (subtitle) {
    return { mainTitle: title, subtitle };
  }

  const colonIdx = title.indexOf(':');
  if (colonIdx > 0 && colonIdx < title.length - 1) {
    return {
      mainTitle: title.slice(0, colonIdx).trim(),
      subtitle: title.slice(colonIdx + 1).trim(),
    };
  }

  return { mainTitle: title || 'Título não informado', subtitle: '' };
}

function ensureTrailingDot(text) {
  const trimmed = String(text || '').trim();
  if (!trimmed) return '';
  if (/[.!?]$/.test(trimmed)) return trimmed;
  return `${trimmed}.`;
}

/**
 * Formats a book into official ABNT NBR 6023 plain text, rich HTML, and structured parts.
 * Uses [S.l.] when city is missing and [s.n.] when publisher is missing.
 */
export function formatABNTReference(book) {
  const authorInfo = formatAuthorsABNT(book?.authors);
  const { mainTitle, subtitle } = splitTitleSubtitle(book?.title, book?.subtitle);
  const city = String(book?.city || '').trim() || '[S.l.]';
  const publisher = String(book?.publisher || '').trim() || '[s.n.]';
  const year = String(book?.year || '').trim() || '[s.d.]';

  const authorSegment = authorInfo.abnt ? `${ensureTrailingDot(authorInfo.abnt)} ` : '';
  const fullTitle = subtitle ? `${mainTitle}: ${subtitle}` : mainTitle;
  const titleWithDot = ensureTrailingDot(fullTitle);
  const publicationSegment = `${city}: ${publisher}, ${year}.`;

  const plain = `${authorSegment}${titleWithDot} ${publicationSegment}`.trim();

  const subtitleHtml = subtitle ? `: ${escapeHtml(subtitle)}` : '';
  const titlePunctuation = /[.!?]$/.test(fullTitle) ? '' : '.';
  const html = `<p style="font-family: 'Times New Roman', Times, serif; font-size: 12pt; line-height: 1.15; text-align: left; margin: 0 0 12pt 0; color: #000000;">${escapeHtml(
    authorSegment
  )}<strong>${escapeHtml(mainTitle)}</strong>${subtitleHtml}${titlePunctuation} ${escapeHtml(publicationSegment)}</p>`;

  return {
    plain,
    html,
    authorInfo,
    parts: {
      authorSegment,
      mainTitle,
      subtitle,
      titlePunctuation,
      publicationSegment,
      city,
      publisher,
      year,
    },
  };
}

/**
 * Generates ready-to-paste indirect citation paragraphs tailored for History papers.
 */
export function buildIndirectCitations(book) {
  const { citationSurnameTitle } = formatAuthorsABNT(book?.authors);
  const year = String(book?.year || '').trim() || 's.d.';

  return [
    `Segundo ${citationSurnameTitle} (${year}), a análise histórica demonstra que a compreensão dos processos sociais exige atenção rigorosa às fontes e ao contexto de sua época.`,
    `De acordo com ${citationSurnameTitle} (${year}), os desdobramentos históricos analisados na obra evidenciam transformações profundas nas estruturas culturais e políticas do período.`,
    `Conforme argumenta ${citationSurnameTitle} (${year}), a interpretação historiográfica permite revisitar o passado a partir de novas problematizações e evidências documentais.`,
  ];
}

/**
 * Cleans pasted excerpts from PDFs (unwanted line breaks, duplicate whitespace, outer quotes).
 */
export function cleanExcerpt(rawText = '') {
  return String(rawText || '')
    .replace(/-\s*\r?\n\s*/g, '')
    .replace(/\r?\n+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim()
    .replace(/^[""“”'‘’]+|[""“”'‘’]+$/g, '')
    .trim();
}

/**
 * Generates both short (<= 3 lines) and long (> 3 lines, 4cm indent) ABNT NBR 10520 direct citations.
 */
export function formatDirectCitations({ excerpt, authorUpper, year, page }) {
  const cleaned = cleanExcerpt(excerpt);
  const cleanAuthor = String(authorUpper || '').trim().toLocaleUpperCase('pt-BR') || 'SOBRENOME';
  const cleanYear = String(year || '').trim() || 's.d.';
  const cleanPage = String(page || '').trim();
  const pagePart = cleanPage ? `, p. ${cleanPage}` : '';
  const refTag = `(${cleanAuthor}, ${cleanYear}${pagePart})`;

  const isLongRecommended = cleaned.length > 210;

  if (!cleaned) {
    return {
      cleaned: '',
      refTag,
      isLongRecommended: false,
      shortPlain: '',
      longPlain: '',
      longHtml: '',
    };
  }

  const trimmedNoTrailingDot = cleaned.replace(/\.+$/, '');
  const shortEndsMark = /[!?]$/.test(trimmedNoTrailingDot);
  const shortQuoted = shortEndsMark ? `"${trimmedNoTrailingDot}"` : `"${trimmedNoTrailingDot}"`;
  const shortPlain = `${shortQuoted} ${refTag}.`;

  const longBody = /[.!?]$/.test(cleaned) ? cleaned : `${cleaned}.`;
  const longPlain = `${longBody} ${refTag}`;
  const longHtml = `<p style="margin-left: 4cm; margin-top: 12pt; margin-bottom: 12pt; font-family: 'Times New Roman', Times, serif; font-size: 10pt; line-height: 1.0; text-align: justify; color: #000000;">${escapeHtml(
    longBody
  )} ${escapeHtml(refTag)}</p>`;

  return {
    cleaned,
    refTag,
    isLongRecommended,
    shortPlain,
    longPlain,
    longHtml,
  };
}

/**
 * Sorts saved books alphabetically by first author's surname (ABNT NBR 6023), then by title.
 */
export function sortBooksABNT(books = []) {
  return [...books].sort((a, b) => {
    const keyA = formatAuthorsABNT(a?.authors).sortKey;
    const keyB = formatAuthorsABNT(b?.authors).sortKey;
    const cmp = keyA.localeCompare(keyB, 'pt-BR', { sensitivity: 'base' });
    if (cmp !== 0) return cmp;
    return String(a?.title || '').localeCompare(String(b?.title || ''), 'pt-BR', {
      sensitivity: 'base',
    });
  });
}
