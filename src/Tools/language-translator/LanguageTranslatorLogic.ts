"use client";

import React, {
  useCallback,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";

const subscribeToMount = () => () => {};
const getClientMountSnapshot = () => true;
const getServerMountSnapshot = () => false;

export type LanguageCode = "auto" | "en" | "bn" | "ar" | "hi" | "ta";
export type TargetLanguageCode = Exclude<LanguageCode, "auto">;

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  nativeLabel: string;
  rtl?: boolean;
}

export const SOURCE_LANGUAGES: LanguageOption[] = [
  { code: "auto", label: "Auto Detect", nativeLabel: "Auto" },
  { code: "en", label: "English", nativeLabel: "English" },
  { code: "bn", label: "Bangla", nativeLabel: "বাংলা" },
  { code: "ar", label: "Arabic", nativeLabel: "العربية", rtl: true },
  { code: "hi", label: "Hindi", nativeLabel: "हिन्दी" },
  { code: "ta", label: "Tamil", nativeLabel: "தமிழ்" },
];

export const TARGET_LANGUAGES: Array<{
  code: TargetLanguageCode;
  label: string;
  nativeLabel: string;
  rtl?: boolean;
}> = [
  { code: "bn", label: "Bangla", nativeLabel: "বাংলা" },
  { code: "en", label: "English", nativeLabel: "English" },
  { code: "ar", label: "Arabic", nativeLabel: "العربية", rtl: true },
  { code: "hi", label: "Hindi", nativeLabel: "हिन्दी" },
  { code: "ta", label: "Tamil", nativeLabel: "தமிழ்" },
];

export interface UseLanguageTranslatorOptions {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}

const FREE_CHAR_LIMIT = 500;
const PRO_CHAR_LIMIT = 3000;

export function useLanguageTranslator(
  optionsOrBackHref:
    | UseLanguageTranslatorOptions
    | string = "/category/daily-tools"
) {
  const normalized = useMemo<UseLanguageTranslatorOptions>(() => {
    if (typeof optionsOrBackHref === "string") {
      return { backHref: optionsOrBackHref, isPro: false };
    }
    return {
      backHref: optionsOrBackHref.backHref ?? "/category/daily-tools",
      isPro: optionsOrBackHref.isPro ?? false,
      onUpgradeClick: optionsOrBackHref.onUpgradeClick,
    };
  }, [optionsOrBackHref]);

  const backHref = normalized.backHref ?? "/category/daily-tools";
  const isPro = normalized.isPro ?? false;
  const onUpgradeClick = normalized.onUpgradeClick;

  const router = useRouter();
  const mounted = useSyncExternalStore(
    subscribeToMount,
    getClientMountSnapshot,
    getServerMountSnapshot
  );

  const [sourceText, setSourceText] = useState<string>("");
  const [translatedText, setTranslatedText] = useState<string>("");
  const [sourceLang, setSourceLang] = useState<LanguageCode>("auto");
  const [targetLang, setTargetLang] = useState<TargetLanguageCode>("bn");
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [copied, setCopied] = useState<boolean>(false);
  const [paidModalOpen, setPaidModalOpen] = useState<boolean>(false);

  const maxChars = isPro ? PRO_CHAR_LIMIT : FREE_CHAR_LIMIT;

  const openUpgradePrompt = useCallback(() => {
    if (onUpgradeClick) {
      onUpgradeClick();
      return;
    }
    setPaidModalOpen(true);
  }, [onUpgradeClick]);

  const handleTextChange = useCallback(
    (value: string) => {
      if (!isPro && value.length > FREE_CHAR_LIMIT) {
        setSourceText(value.slice(0, FREE_CHAR_LIMIT));
        openUpgradePrompt();
        return;
      }
      setSourceText(value.slice(0, maxChars));
      if (errorMessage) setErrorMessage("");
    },
    [isPro, maxChars, errorMessage, openUpgradePrompt]
  );

  const handleSwapLanguages = useCallback(() => {
    if (sourceLang === "auto") {
      setSourceLang(targetLang);
      setTargetLang("en");
      return;
    }
    const prevSource = sourceLang;
    setSourceLang(targetLang);
    setTargetLang(prevSource);
    if (translatedText) {
      setSourceText(translatedText);
      setTranslatedText(sourceText);
    }
  }, [sourceLang, targetLang, sourceText, translatedText]);

  const handleTranslate = useCallback(async () => {
    const trimmed = sourceText.trim();
    if (!trimmed) {
      setErrorMessage("Please enter text to translate.");
      return;
    }

    if (!isPro && trimmed.length > FREE_CHAR_LIMIT) {
      openUpgradePrompt();
      return;
    }

    setLoading(true);
    setErrorMessage("");

    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: trimmed,
          sourceLang,
          targetLang,
        }),
      });

      const data = (await res.json()) as {
        translatedText?: string;
        error?: string;
      };

      if (!res.ok || !data.translatedText) {
        setErrorMessage(
          data.error || "Translation failed. Please try again."
        );
        return;
      }

      setTranslatedText(data.translatedText);
    } catch {
      setErrorMessage("Could not connect to translation service.");
    } finally {
      setLoading(false);
    }
  }, [sourceText, isPro, openUpgradePrompt, sourceLang, targetLang]);

  const handleCopyOutput = useCallback(async () => {
    if (!translatedText) return;
    try {
      await navigator.clipboard.writeText(translatedText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
    }
  }, [translatedText]);

  const handleReset = useCallback(() => {
    setSourceText("");
    setTranslatedText("");
    setSourceLang("auto");
    setTargetLang("bn");
    setErrorMessage("");
    setCopied(false);
  }, []);

  const handleBackClick = useCallback(() => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push(backHref);
    }
  }, [router, backHref]);

  const goToMembership = useCallback(() => {
    setPaidModalOpen(false);
    router.push("/membership");
  }, [router]);

  const closePaidModal = useCallback(() => {
    setPaidModalOpen(false);
  }, []);

  const isTargetRtl = targetLang === "ar";
  const isSourceRtl = sourceLang === "ar";

  return {
    mounted,
    sourceText,
    handleTextChange,
    translatedText,
    sourceLang,
    setSourceLang,
    targetLang,
    setTargetLang,
    handleSwapLanguages,
    handleTranslate,
    loading,
    errorMessage,
    copied,
    maxChars,
    isPro,
    isSourceRtl,
    isTargetRtl,
    paidModalOpen,
    openUpgradePrompt,
    handleCopyOutput,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  };
}