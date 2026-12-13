"use client";

import { useCallback, useRef, useState } from "react";

export function useDownloadWithAd(isPro: boolean) {
  const [isAdOpen, setIsAdOpen] = useState<boolean>(false);
  const pendingActionRef = useRef<(() => void | Promise<void>) | null>(null);

  const triggerDownloadWithAd = useCallback(
    (downloadFn: () => void | Promise<void>) => {
      if (isPro) {
        void downloadFn();
        return;
      }

      pendingActionRef.current = downloadFn;
      setIsAdOpen(true);
    },
    [isPro]
  );

  const handleAdComplete = useCallback(() => {
    setIsAdOpen(false);
    const fn = pendingActionRef.current;
    pendingActionRef.current = null;
    if (fn) {
      void fn();
    }
  }, []);

  const handleAdClose = useCallback(() => {
    setIsAdOpen(false);
    pendingActionRef.current = null;
  }, []);

  return {
    isAdOpen,
    triggerDownloadWithAd,
    handleAdComplete,
    handleAdClose,
  };
}