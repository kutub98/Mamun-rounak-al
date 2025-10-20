"use client";

import { createContext, useContext, useState, useEffect } from "react";
import { languages, translations, defaultLanguage } from "@/lib/languages";

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  const [currentLanguage, setCurrentLanguage] = useState(defaultLanguage);
  const [isLoading, setIsLoading] = useState(true);

  // Load language from localStorage on mount
  useEffect(() => {
    const savedLanguage = localStorage.getItem("health-sathi-language");
    if (savedLanguage && languages[savedLanguage]) {
      setCurrentLanguage(savedLanguage);
    }
    setIsLoading(false);
  }, []);

  // Save language to localStorage when it changes
  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem("health-sathi-language", currentLanguage);
    }
  }, [currentLanguage, isLoading]);

  const changeLanguage = (languageCode) => {
    if (languages[languageCode]) {
      setCurrentLanguage(languageCode);
    }
  };

  const t = (key) => {
    return (
      translations[currentLanguage]?.[key] ||
      translations[defaultLanguage]?.[key] ||
      key
    );
  };

  const getCurrentLanguageInfo = () => {
    return languages[currentLanguage];
  };

  const getAllLanguages = () => {
    return Object.values(languages);
  };

  const value = {
    currentLanguage,
    changeLanguage,
    t,
    getCurrentLanguageInfo,
    getAllLanguages,
    isLoading,
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
