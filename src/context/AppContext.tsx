import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { Language, OverviewData } from '../types';

interface AppContextValue {
  lang: Language;
  toggleLang: () => void;
  currentPath: string;
  navigate: (path: string) => void;
  overview: OverviewData | null;
  loadingOverview: boolean;
  overviewError: string | null;
  refreshOverview: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('attaqwa_lang');
      return saved === 'en' ? 'en' : 'bn';
    } catch {
      return 'bn';
    }
  });
  const [currentPath, setCurrentPath] = useState<string>(() => {
    return window.location.pathname + window.location.search + window.location.hash;
  });
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [loadingOverview, setLoadingOverview] = useState<boolean>(true);
  const [overviewError, setOverviewError] = useState<string | null>(null);

  const toggleLang = useCallback(() => {
    setLang((prev) => {
      const next = prev === 'bn' ? 'en' : 'bn';
      try {
        localStorage.setItem('attaqwa_lang', next);
      } catch {
        // ignore storage restrictions
      }
      document.documentElement.lang = next;
      return next;
    });
  }, []);

  const navigate = useCallback((path: string) => {
    if (window.location.pathname + window.location.search + window.location.hash !== path) {
      window.history.pushState({}, '', path);
    }
    setCurrentPath(path);
    const hashPart = path.split('#')[1];
    if (hashPart) {
      requestAnimationFrame(() => {
        const target = document.getElementById(hashPart);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth' });
        }
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(window.location.pathname + window.location.search + window.location.hash);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const refreshOverview = useCallback(async () => {
    try {
      setLoadingOverview(true);
      setOverviewError(null);
      const res = await fetch('/api/public/overview');
      if (!res.ok) throw new Error('Failed to load organization overview');
      const data = (await res.json()) as OverviewData;
      setOverview(data);
    } catch (err) {
      setOverviewError(err instanceof Error ? err.message : 'Unable to load data');
    } finally {
      setLoadingOverview(false);
    }
  }, []);

  useEffect(() => {
    void refreshOverview();
  }, [refreshOverview]);

  return (
    <AppContext.Provider
      value={{
        lang,
        toggleLang,
        currentPath,
        navigate,
        overview,
        loadingOverview,
        overviewError,
        refreshOverview,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext must be used inside AppProvider');
  return ctx;
}
