export const CLASSIC_HISTORY_BOOKS = [
  {
    id: 'classic-marc-bloch',
    title: 'Apologia da História: ou o ofício de historiador',
    subtitle: '',
    authors: ['Marc Bloch'],
    city: 'Rio de Janeiro',
    publisher: 'Jorge Zahar',
    year: '2001',
    source: 'Clássico de História',
  },
  {
    id: 'classic-gilberto-freyre',
    title: 'Casa-Grande & Senzala: formação da família brasileira sob o regime da economia patriarcal',
    subtitle: '',
    authors: ['Gilberto Freyre'],
    city: 'São Paulo',
    publisher: 'Global',
    year: '2003',
    source: 'Clássico de História',
  },
  {
    id: 'classic-sergio-buarque',
    title: 'Raízes do Brasil',
    subtitle: '',
    authors: ['Sérgio Buarque de Holanda'],
    city: 'São Paulo',
    publisher: 'Companhia das Letras',
    year: '1995',
    source: 'Clássico de História',
  },
  {
    id: 'classic-carlo-ginzburg',
    title: 'O Queijo e os Vermes: o cotidiano e as ideias de um moleiro perseguido pela Inquisição',
    subtitle: '',
    authors: ['Carlo Ginzburg'],
    city: 'São Paulo',
    publisher: 'Companhia das Letras',
    year: '2006',
    source: 'Clássico de História',
  },
  {
    id: 'classic-eric-hobsbawm',
    title: 'A Era dos Extremos: o breve século XX (1914-1991)',
    subtitle: '',
    authors: ['Eric Hobsbawm'],
    city: 'São Paulo',
    publisher: 'Companhia das Letras',
    year: '1995',
    source: 'Clássico de História',
  },
];

function extractYear(value) {
  if (!value) return '';
  if (Array.isArray(value)) {
    for (const item of value) {
      const found = extractYear(item);
      if (found) return found;
    }
    return '';
  }
  const match = String(value).match(/\b(1[0-9]{3}|20[0-9]{2})\b/);
  return match ? match[1] : '';
}

function normalizeCity(place) {
  if (!place) return '';
  const raw = Array.isArray(place) ? place[0] : place;
  if (!raw) return '';
  const cleaned = String(raw).split(',')[0].replace(/[[\]]/g, '').trim();
  return cleaned;
}

function isLikelyIsbn(query) {
  const digits = query.replace(/[^0-9Xx]/g, '');
  return digits.length === 10 || digits.length === 13;
}

async function fetchWithTimeout(url, timeoutMs = 9000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

async function queryOpenLibrary(query) {
  const trimmed = query.trim();
  const cleanIsbn = trimmed.replace(/[^0-9Xx]/g, '');
  const param = isLikelyIsbn(trimmed)
    ? `isbn=${encodeURIComponent(cleanIsbn)}`
    : `q=${encodeURIComponent(trimmed)}`;

  const url = `https://openlibrary.org/search.json?${param}&limit=6&fields=key,title,subtitle,author_name,publisher,publish_place,first_publish_year,publish_year,isbn`;
  const data = await fetchWithTimeout(url);
  const docs = Array.isArray(data?.docs) ? data.docs : [];

  return docs
    .filter((doc) => doc?.title)
    .map((doc, idx) => ({
      id: doc.key ? `ol-${doc.key.replace(/\//g, '-')}` : `ol-${Date.now()}-${idx}`,
      title: String(doc.title).trim(),
      subtitle: doc.subtitle ? String(doc.subtitle).trim() : '',
      authors: Array.isArray(doc.author_name) && doc.author_name.length > 0 ? doc.author_name : [],
      city: normalizeCity(doc.publish_place),
      publisher: Array.isArray(doc.publisher) && doc.publisher[0] ? String(doc.publisher[0]).trim() : '',
      year: extractYear(doc.first_publish_year) || extractYear(doc.publish_year) || '',
      source: 'Open Library',
    }));
}

async function queryGoogleBooks(query) {
  const trimmed = query.trim();
  const cleanIsbn = trimmed.replace(/[^0-9Xx]/g, '');
  const qParam = isLikelyIsbn(trimmed) ? `isbn:${cleanIsbn}` : trimmed;
  const url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(qParam)}&maxResults=6`;
  const data = await fetchWithTimeout(url);
  const items = Array.isArray(data?.items) ? data.items : [];

  return items
    .filter((item) => item?.volumeInfo?.title)
    .map((item, idx) => {
      const info = item.volumeInfo;
      return {
        id: item.id ? `gb-${item.id}` : `gb-${Date.now()}-${idx}`,
        title: String(info.title).trim(),
        subtitle: info.subtitle ? String(info.subtitle).trim() : '',
        authors: Array.isArray(info.authors) ? info.authors : [],
        city: '',
        publisher: info.publisher ? String(info.publisher).trim() : '',
        year: extractYear(info.publishedDate) || '',
        source: 'Google Books',
      };
    });
}

/**
 * Searches Open Library first and automatically falls back to Google Books API if needed.
 */
export async function searchBooks(query) {
  const trimmed = String(query || '').trim();
  if (!trimmed) {
    throw new Error('Digite o nome de um livro, autor ou ISBN para buscar.');
  }

  let openLibraryFailed = false;
  try {
    const olResults = await queryOpenLibrary(trimmed);
    if (olResults.length > 0) {
      return olResults;
    }
  } catch {
    openLibraryFailed = true;
  }

  try {
    const gbResults = await queryGoogleBooks(trimmed);
    if (gbResults.length > 0) {
      return gbResults;
    }
  } catch {
    if (openLibraryFailed) {
      throw new Error(
        'Não foi possível conectar às bibliotecas online agora. Verifique sua internet ou teste com um livro clássico.'
      );
    }
  }

  throw new Error(
    'Nenhum livro encontrado com esse termo. Tente buscar só pelo título, sobrenome do autor ou ISBN.'
  );
}
