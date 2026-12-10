"use client";

import React, { createContext, useContext, useState, ReactNode } from "react";
import { en, Translations } from "../locales/en";
import { translate } from "@/lib/translate";

type Locale = "en"; // Add more as needed

interface TranslationContextType {
  t: (key: string, params?: Record<string, string | number>) => any;
  locale: Locale;
  setLocale: (locale: Locale) => void;
}

const TranslationContext = createContext<TranslationContextType | undefined>(undefined);

const translations: Record<Locale, Translations> = {
  en,
};

export const TranslationProvider = ({ children }: { children: ReactNode }) => {
  const [locale, setLocale] = useState<Locale>("en");

  const t = translate;

  return (
    <TranslationContext.Provider value={{ t, locale, setLocale }}>
      {children}
    </TranslationContext.Provider>
  );
};

export const useTranslation = () => {
  const context = useContext(TranslationContext);
  if (context === undefined) {
    throw new Error("useTranslation must be used within a TranslationProvider");
  }
  return context;
};
