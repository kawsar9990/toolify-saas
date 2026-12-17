"use client";

import  {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";

const subscribeToMount = () => () => {};
const getClientMountSnapshot = () => true;
const getServerMountSnapshot = () => false;

export type PlaybackState = "idle" | "speaking" | "paused";

export interface UseTextToSpeechStudioOptions {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}

const DEFAULT_SAMPLE_TEXT =
  "Welcome to Text to Speech Studio. Type or paste any text here and listen to it read aloud directly in your browser.";

export function useTextToSpeechStudio(
  optionsOrBackHref:
    | UseTextToSpeechStudioOptions
    | string = "/category/video-tool"
) {
  const normalized = useMemo<UseTextToSpeechStudioOptions>(() => {
    if (typeof optionsOrBackHref === "string") {
      return { backHref: optionsOrBackHref, isPro: false };
    }
    return {
      backHref: optionsOrBackHref.backHref ?? "/category/video-tool",
      isPro: optionsOrBackHref.isPro ?? false,
      onUpgradeClick: optionsOrBackHref.onUpgradeClick,
    };
  }, [optionsOrBackHref]);

  const backHref = normalized.backHref ?? "/category/video-tool";
  const isPro = normalized.isPro ?? false;
  const onUpgradeClick = normalized.onUpgradeClick;

  const router = useRouter();
  const mounted = useSyncExternalStore(
    subscribeToMount,
    getClientMountSnapshot,
    getServerMountSnapshot
  );

  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const [text, setText] = useState<string>(DEFAULT_SAMPLE_TEXT);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceUri, setSelectedVoiceUri] = useState<string>("");
  const [rate, setRate] = useState<number>(1);
  const [pitch, setPitch] = useState<number>(1);
  const [volume, setVolume] = useState<number>(1);
  const [playbackState, setPlaybackState] = useState<PlaybackState>("idle");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [paidModalOpen, setPaidModalOpen] = useState<boolean>(false);

  const isSupported =
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    typeof SpeechSynthesisUtterance !== "undefined";

  useEffect(() => {
    if (!mounted || !isSupported) return;

    const loadVoices = () => {
      const available = window.speechSynthesis.getVoices() || [];
      setVoices(available);
      if (available.length > 0) {
        setSelectedVoiceUri((prev) => {
          if (prev && available.some((v) => v.voiceURI === prev)) {
            return prev;
          }
          const defaultVoice =
            available.find((v) => v.default) || available[0];
          return defaultVoice?.voiceURI || "";
        });
      }
    };

    loadVoices();
    window.speechSynthesis.addEventListener("voiceschanged", loadVoices);

    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", loadVoices);
      try {
        window.speechSynthesis.cancel();
      } catch {
      }
    };
  }, [mounted, isSupported]);

  const openUpgradePrompt = useCallback(() => {
    if (onUpgradeClick) {
      onUpgradeClick();
      return;
    }
    setPaidModalOpen(true);
  }, [onUpgradeClick]);

  const effectiveRate = isPro ? rate : 1;
  const effectivePitch = isPro ? pitch : 1;
  const effectiveVolume = isPro ? volume : 1;

  const handleStop = useCallback(() => {
    if (!isSupported) return;
    try {
      window.speechSynthesis.cancel();
    } catch {
    }
    utteranceRef.current = null;
    setPlaybackState("idle");
  }, [isSupported]);

  const handleSpeak = useCallback(() => {
    setErrorMessage("");
    if (!isSupported) {
      setErrorMessage("Speech synthesis is not supported in this browser.");
      return;
    }

    const cleanText = text.trim();
    if (!cleanText) {
      setErrorMessage("Please enter some text to speak.");
      return;
    }

    if (playbackState === "paused") {
      try {
        window.speechSynthesis.resume();
        setPlaybackState("speaking");
        return;
      } catch {
      }
    }

    try {
      window.speechSynthesis.cancel();
    } catch {
    }

    const utterance = new SpeechSynthesisUtterance(cleanText);
    const chosenVoice = voices.find((v) => v.voiceURI === selectedVoiceUri);
    if (chosenVoice) {
      utterance.voice = chosenVoice;
      utterance.lang = chosenVoice.lang;
    }
    utterance.rate = effectiveRate;
    utterance.pitch = effectivePitch;
    utterance.volume = effectiveVolume;

    utterance.onstart = () => {
      setPlaybackState("speaking");
    };
    utterance.onpause = () => {
      setPlaybackState("paused");
    };
    utterance.onresume = () => {
      setPlaybackState("speaking");
    };
    utterance.onend = () => {
      utteranceRef.current = null;
      setPlaybackState("idle");
    };
    utterance.onerror = (event) => {
      if (event.error === "canceled" || event.error === "interrupted") {
        setPlaybackState("idle");
        return;
      }
      utteranceRef.current = null;
      setPlaybackState("idle");
      setErrorMessage("Could not play speech for this text or voice.");
    };

    utteranceRef.current = utterance;
    setPlaybackState("speaking");
    window.speechSynthesis.speak(utterance);
  }, [
    isSupported,
    text,
    playbackState,
    voices,
    selectedVoiceUri,
    effectiveRate,
    effectivePitch,
    effectiveVolume,
  ]);

  const handlePause = useCallback(() => {
    if (!isSupported) return;
    try {
      window.speechSynthesis.pause();
      setPlaybackState("paused");
    } catch {
    }
  }, [isSupported]);

  const handleRateChange = useCallback(
    (nextVal: number) => {
      if (!isPro) {
        openUpgradePrompt();
        return;
      }
      setRate(Math.max(0.5, Math.min(2, Number(nextVal.toFixed(2)))));
    },
    [isPro, openUpgradePrompt]
  );

  const handlePitchChange = useCallback(
    (nextVal: number) => {
      if (!isPro) {
        openUpgradePrompt();
        return;
      }
      setPitch(Math.max(0.5, Math.min(2, Number(nextVal.toFixed(2)))));
    },
    [isPro, openUpgradePrompt]
  );

  const handleVolumeChange = useCallback(
    (nextVal: number) => {
      if (!isPro) {
        openUpgradePrompt();
        return;
      }
      setVolume(Math.max(0, Math.min(1, Number(nextVal.toFixed(2)))));
    },
    [isPro, openUpgradePrompt]
  );

  const handleReset = useCallback(() => {
    handleStop();
    setText(DEFAULT_SAMPLE_TEXT);
    setRate(1);
    setPitch(1);
    setVolume(1);
    setErrorMessage("");
  }, [handleStop]);

  const handleBackClick = useCallback(() => {
    handleStop();
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push(backHref);
    }
  }, [handleStop, router, backHref]);

  const goToMembership = useCallback(() => {
    setPaidModalOpen(false);
    router.push("/membership");
  }, [router]);

  const closePaidModal = useCallback(() => {
    setPaidModalOpen(false);
  }, []);

  return {
    mounted,
    isSupported,
    text,
    setText,
    voices,
    selectedVoiceUri,
    setSelectedVoiceUri,
    rate: effectiveRate,
    handleRateChange,
    pitch: effectivePitch,
    handlePitchChange,
    volume: effectiveVolume,
    handleVolumeChange,
    playbackState,
    errorMessage,
    isPro,
    paidModalOpen,
    openUpgradePrompt,
    handleSpeak,
    handlePause,
    handleStop,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  };
}