"use client";

import { createContext, useContext, useState, useEffect } from "react";
import NProgress from "nprogress";

const LoadingContext = createContext();

export function LoadingProvider({ children }) {
  const [isPageReloading, setIsPageReloading] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  useEffect(() => {
    // Check if this is a page reload
    const isReload = window.performance.navigation.type === 1;

    if (isReload) {
      setIsPageReloading(true);
      NProgress.start();

      // Simulate loading time for better UX
      const timer = setTimeout(() => {
        NProgress.done();
        setIsPageReloading(false);
        setIsInitialLoad(false);
      }, 800);

      return () => {
        clearTimeout(timer);
        NProgress.done();
      };
    } else {
      // For normal navigation, just mark initial load as complete immediately
      setIsInitialLoad(false);
    }
  }, []);

  const value = {
    isPageReloading,
    isInitialLoad,
    setIsInitialLoad,
  };

  return (
    <LoadingContext.Provider value={value}>{children}</LoadingContext.Provider>
  );
}

export function useLoading() {
  const context = useContext(LoadingContext);
  if (context === undefined) {
    throw new Error("useLoading must be used within a LoadingProvider");
  }
  return context;
}
