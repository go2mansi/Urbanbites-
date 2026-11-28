import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { AppLanguage } from '../data/menuCatalog';
import { TRANSLATIONS, type TranslationKey } from '../i18n/translations';

const LANG_STORAGE_KEY = 'urban-bites-lang-v1';

interface LanguageContextValue {
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  t: (key: TranslationKey) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function loadInitialLanguage(): AppLanguage {
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'hinglish' || saved === 'en' || saved === 'hi') {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return 'hinglish';
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<AppLanguage>(loadInitialLanguage);

  useEffect(() => {
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, language);
    } catch {
      // ignore storage errors
    }
    document.documentElement.lang = language === 'hi' ? 'hi' : 'en';
  }, [language]);

  const setLanguage = (lang: AppLanguage) => {
    setLanguageState(lang);
  };

  const t = (key: TranslationKey): string => {
    return TRANSLATIONS[language][key] ?? TRANSLATIONS.hinglish[key];
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return ctx;
}
