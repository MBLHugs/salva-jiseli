import React, { useState, useEffect, useRef, useCallback } from 'react';
import { LilyWatermark } from './components/LilySvg';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { Toast } from './components/Toast';
import { WelcomeModal } from './components/WelcomeModal';
import { QuickSearchTab } from './components/QuickSearchTab';
import { DirectQuoteTab } from './components/DirectQuoteTab';
import { SavedBibliographyTab } from './components/SavedBibliographyTab';

const STORAGE_KEY = 'salva_jiseli_saved_books_v1';
const WELCOME_STORAGE_KEY = 'salva_jiseli_welcome_seen_v1';

function loadSavedBooks() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function shouldShowWelcome() {
  try {
    const isStandalone =
      window.matchMedia?.('(display-mode: standalone)')?.matches ||
      window.navigator?.standalone === true;
    if (isStandalone) return false;
    return window.localStorage.getItem(WELCOME_STORAGE_KEY) !== 'true';
  } catch {
    return false;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState('search');
  const [savedBooks, setSavedBooks] = useState(loadSavedBooks);
  const [selectedQuoteBookId, setSelectedQuoteBookId] = useState('');
  const [showWelcome, setShowWelcome] = useState(shouldShowWelcome);
  const [deferredInstallPrompt, setDeferredInstallPrompt] = useState(null);
  const [toast, setToast] = useState({ visible: false, message: '' });
  const toastTimerRef = useRef(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(savedBooks));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [savedBooks]);

  useEffect(() => {
    const handleBeforeInstall = (event) => {
      event.preventDefault();
      setDeferredInstallPrompt(event);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
  }, []);

  const notify = useCallback((message) => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast({ visible: true, message });
    toastTimerRef.current = setTimeout(() => {
      setToast({ visible: false, message: '' });
    }, 2400);
  }, []);

  const handleDismissWelcome = useCallback(() => {
    try {
      window.localStorage.setItem(WELCOME_STORAGE_KEY, 'true');
    } catch {
      // Ignore storage errors
    }
    setShowWelcome(false);
  }, []);

  const handleInstallApp = useCallback(async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    try {
      await deferredInstallPrompt.userChoice;
    } finally {
      setDeferredInstallPrompt(null);
      handleDismissWelcome();
    }
  }, [deferredInstallPrompt, handleDismissWelcome]);

  const handleSaveBook = useCallback(
    (book) => {
      if (!book) return;
      setSavedBooks((prev) => {
        const exists = prev.some((item) => item.id === book.id);
        if (exists) {
          return prev.map((item) => (item.id === book.id ? { ...book } : item));
        }
        return [...prev, { ...book }];
      });
      notify('Salvo no Meu Trabalho ✨');
    },
    [notify]
  );

  const handleRemoveBook = useCallback(
    (id) => {
      setSavedBooks((prev) => prev.filter((item) => item.id !== id));
      if (selectedQuoteBookId === id) {
        setSelectedQuoteBookId('');
      }
      notify('Referência removida da lista');
    },
    [selectedQuoteBookId, notify]
  );

  const handleUseForQuote = useCallback((bookId) => {
    setSelectedQuoteBookId(bookId);
    setActiveTab('quote');
  }, []);

  return (
    <div className="min-h-dvh bg-[#FAF8F5] text-[#2B302C] relative">
      <LilyWatermark />

      <div className="relative z-10 max-w-[480px] mx-auto min-h-dvh flex flex-col">
        <Header />

        <main className="flex-1 px-4 pb-safe-nav">
          {activeTab === 'search' && (
            <QuickSearchTab
              savedBooks={savedBooks}
              onSaveBook={handleSaveBook}
              onNotify={notify}
            />
          )}

          {activeTab === 'quote' && (
            <DirectQuoteTab
              savedBooks={savedBooks}
              selectedBookId={selectedQuoteBookId}
              onSelectBookId={setSelectedQuoteBookId}
              onNotify={notify}
            />
          )}

          {activeTab === 'saved' && (
            <SavedBibliographyTab
              savedBooks={savedBooks}
              onRemoveBook={handleRemoveBook}
              onUseForQuote={handleUseForQuote}
              onGoToSearch={() => setActiveTab('search')}
              onNotify={notify}
            />
          )}
        </main>
      </div>

      <Toast message={toast.message} visible={toast.visible} />

      <BottomNav
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        savedCount={savedBooks.length}
      />

      <WelcomeModal
        visible={showWelcome}
        onDismiss={handleDismissWelcome}
        canInstall={Boolean(deferredInstallPrompt)}
        onInstall={handleInstallApp}
      />
    </div>
  );
}
