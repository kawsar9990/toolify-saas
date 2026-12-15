"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";

const subscribeToMount = () => () => {};
const getClientMountSnapshot = () => true;
const getServerMountSnapshot = () => false;

const STORAGE_KEY = "toolify_tasbih_state_v1";

export interface DhikrPreset {
  id: string;
  arabic: string;
  transliteration: string;
  meaning: string;
  defaultTarget: number;
}

export const DHIKR_PRESETS: DhikrPreset[] = [
  {
    id: "subhanallah",
    arabic: "سُبْحَانَ اللَّهِ",
    transliteration: "SubhanAllah",
    meaning: "Glory be to Allah",
    defaultTarget: 33,
  },
  {
    id: "alhamdulillah",
    arabic: "الْحَمْدُ لِلَّهِ",
    transliteration: "Alhamdulillah",
    meaning: "All praise is due to Allah",
    defaultTarget: 33,
  },
  {
    id: "allahu-akbar",
    arabic: "اللَّهُ أَكْبَرُ",
    transliteration: "Allahu Akbar",
    meaning: "Allah is the Greatest",
    defaultTarget: 34,
  },
  {
    id: "astaghfirullah",
    arabic: "أَسْتَغْفِرُ اللَّهَ",
    transliteration: "Astaghfirullah",
    meaning: "I seek forgiveness from Allah",
    defaultTarget: 100,
  },
];

export interface UseTasbihCounterOptions {
  backHref?: string;
}

interface PersistedTasbihState {
  selectedId: string;
  count: number;
  totalSessionCount: number;
  completedCycles: number;
  target: number;
  hapticEnabled: boolean;
}

export function useTasbihCounter(
  optionsOrBackHref: UseTasbihCounterOptions | string = "/categories/religious"
) {
  const backHref = useMemo(() => {
    if (typeof optionsOrBackHref === "string") {
      return optionsOrBackHref;
    }
    return optionsOrBackHref.backHref ?? "/categories/religious";
  }, [optionsOrBackHref]);

  const router = useRouter();

  const mounted = useSyncExternalStore(
    subscribeToMount,
    getClientMountSnapshot,
    getServerMountSnapshot
  );

  const [selectedId, setSelectedId] = useState<string>("subhanallah");
  const [count, setCount] = useState<number>(0);
  const [totalSessionCount, setTotalSessionCount] = useState<number>(0);
  const [completedCycles, setCompletedCycles] = useState<number>(0);
  const [target, setTarget] = useState<number>(33);
  const [hapticEnabled, setHapticEnabled] = useState<boolean>(true);
  const [cycleNotice, setCycleNotice] = useState<string>("");
  const [hasHydrated, setHasHydrated] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const hydrationId = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<PersistedTasbihState>;
          if (parsed.selectedId) setSelectedId(parsed.selectedId);
          if (typeof parsed.count === "number") {
            setCount(Math.max(0, parsed.count));
          }
          if (typeof parsed.totalSessionCount === "number") {
            setTotalSessionCount(Math.max(0, parsed.totalSessionCount));
          }
          if (typeof parsed.completedCycles === "number") {
            setCompletedCycles(Math.max(0, parsed.completedCycles));
          }
          if (typeof parsed.target === "number" && parsed.target > 0) {
            setTarget(parsed.target);
          }
          if (typeof parsed.hapticEnabled === "boolean") {
            setHapticEnabled(parsed.hapticEnabled);
          }
        }
      } catch {

      } finally {
        setHasHydrated(true);
      }
    }, 0);

    return () => window.clearTimeout(hydrationId);
  }, []);

  useEffect(() => {
    if (!mounted || !hasHydrated || typeof window === "undefined") return;
    try {
      const payload: PersistedTasbihState = {
        selectedId,
        count,
        totalSessionCount,
        completedCycles,
        target,
        hapticEnabled,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
    }
  }, [
    mounted,
    selectedId,
    count,
    totalSessionCount,
    completedCycles,
    target,
    hapticEnabled,
  ]);

  const activeIndex = useMemo(() => {
    const idx = DHIKR_PRESETS.findIndex((item) => item.id === selectedId);
    return idx >= 0 ? idx : 0;
  }, [selectedId]);

  const activeDhikr = DHIKR_PRESETS[activeIndex] ?? DHIKR_PRESETS[0];

  const triggerPulse = useCallback(
    (pattern: number | number[]) => {
      if (!hapticEnabled || typeof navigator === "undefined") return;
      if (typeof navigator.vibrate === "function") {
        try {
          navigator.vibrate(pattern);
        } catch {
        }
      }
    },
    [hapticEnabled]
  );

  const handleIncrement = useCallback(() => {
    setCycleNotice("");
    setTotalSessionCount((prev) => prev + 1);

    const nextCount = count + 1;

    if (nextCount >= target) {
      const nextPreset =
        DHIKR_PRESETS[(activeIndex + 1) % DHIKR_PRESETS.length];
      setCount(0);
      setCompletedCycles((c) => c + 1);
      setSelectedId(nextPreset.id);
      setTarget(nextPreset.defaultTarget);
      setCycleNotice(
        `${target} completed — moved to ${nextPreset.transliteration}`
      );
      triggerPulse([35, 30, 35]);
      return;
    }

    setCount(nextCount);
    triggerPulse(15);
  }, [activeIndex, count, target, triggerPulse]);

  const handleDecrement = useCallback(() => {
    setCycleNotice("");
    setCount((prev) => {
      if (prev <= 0) return 0;
      return prev - 1;
    });
    setTotalSessionCount((prev) => (prev > 0 ? prev - 1 : 0));
  }, []);

  const handleSelectDhikr = useCallback((preset: DhikrPreset) => {
    setSelectedId(preset.id);
    setTarget(preset.defaultTarget);
    setCount(0);
    setCycleNotice("");
  }, []);

  const handleSelectTarget = useCallback((nextTarget: number) => {
    setTarget(nextTarget);
    setCount((prev) => (prev >= nextTarget ? 0 : prev));
    setCycleNotice("");
  }, []);

  const handleToggleHaptic = useCallback(() => {
    setHapticEnabled((prev) => !prev);
  }, []);

  const handleResetCurrent = useCallback(() => {
    setCount(0);
    setCycleNotice("");
  }, []);

  const handleResetAll = useCallback(() => {
    setCount(0);
    setTotalSessionCount(0);
    setCompletedCycles(0);
    setCycleNotice("");
  }, []);

  const handleBackClick = useCallback(() => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push(backHref);
    }
  }, [router, backHref]);

  const progressPercent = useMemo(() => {
    if (target <= 0) return 0;
    return Math.min(100, Math.round((count / target) * 100));
  }, [count, target]);

  return {
    mounted,
    presets: DHIKR_PRESETS,
    activeDhikr,
    count,
    totalSessionCount,
    completedCycles,
    target,
    progressPercent,
    hapticEnabled,
    cycleNotice,
    handleIncrement,
    handleDecrement,
    handleSelectDhikr,
    handleSelectTarget,
    handleToggleHaptic,
    handleResetCurrent,
    handleResetAll,
    handleBackClick,
  };
}