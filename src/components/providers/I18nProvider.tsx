"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { en, type Dictionary } from "@/lib/i18n/en";
import { bn } from "@/lib/i18n/bn";

export type UILanguage = "en" | "bn";

interface I18nContextValue {
  lang: UILanguage;
  setLang: (lang: UILanguage) => void;
  toggleLang: () => void;
  t: Dictionary;
}

const STORAGE_KEY = "cover-hub-ui-lang";

const I18nContext = createContext<I18nContextValue>({
  lang: "en",
  setLang: () => {},
  toggleLang: () => {},
  t: en,
});

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<UILanguage>("en");

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved === "bn" || saved === "en") {
          setLangState(saved);
          document.documentElement.lang = saved;
        }
      } catch {
        // Ignore storage access errors in restricted contexts
      }
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const setLang = (next: UILanguage) => {
    setLangState(next);
    document.documentElement.lang = next;
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore
    }
  };

  const toggleLang = () => setLang(lang === "en" ? "bn" : "en");

  return (
    <I18nContext.Provider
      value={{
        lang,
        setLang,
        toggleLang,
        t: lang === "bn" ? bn : en,
      }}
    >
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  return useContext(I18nContext);
}
