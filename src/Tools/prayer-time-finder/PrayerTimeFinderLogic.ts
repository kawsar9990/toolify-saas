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

export type AsrSchoolMode = "hanafi" | "shafi";

export interface PrayerSlot {
  key: "Fajr" | "Dhuhr" | "Asr" | "Maghrib" | "Isha";
  label: string;
  time24: string;
  timeFormatted: string;
}

export interface UsePrayerTimeFinderOptions {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}

const DEFAULT_COUNTRY = "Bangladesh";
const DEFAULT_CITY = "Tangail";

function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function isoToApiDate(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return "";
  const [, year, month, day] = match;
  return `${day}-${month}-${year}`;
}

function cleanApiTime(raw: string | undefined): string {
  if (!raw) return "--:--";
  const match = /(\d{1,2}:\d{2})/.exec(raw.trim());
  if (!match) return raw.trim();
  const [hStr, mStr] = match[1].split(":");
  const h = Number(hStr);
  const m = Number(mStr);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return match[1];
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function formatPrayerTime(
  time24: string,
  use24Hour: boolean
): string {
  const match = /^(\d{2}):(\d{2})$/.exec(time24);
  if (!match) return time24;
  const hour24 = Number(match[1]);
  const minute = Number(match[2]);
  if (use24Hour) {
    return `${String(hour24).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
  }
  const period = hour24 >= 12 ? "PM" : "AM";
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${hour12}:${String(minute).padStart(2, "0")} ${period}`;
}

export function usePrayerTimeFinder(
  optionsOrBackHref:
    | UsePrayerTimeFinderOptions
    | string = "/category/religious"
) {
  const normalized = useMemo<UsePrayerTimeFinderOptions>(() => {
    if (typeof optionsOrBackHref === "string") {
      return { backHref: optionsOrBackHref, isPro: false };
    }
    return {
      backHref: optionsOrBackHref.backHref ?? "/category/religious",
      isPro: optionsOrBackHref.isPro ?? false,
      onUpgradeClick: optionsOrBackHref.onUpgradeClick,
    };
  }, [optionsOrBackHref]);

  const backHref = normalized.backHref ?? "/category/religious";
  const isPro = normalized.isPro ?? false;
  const onUpgradeClick = normalized.onUpgradeClick;

  const router = useRouter();
  const mounted = useSyncExternalStore(
    subscribeToMount,
    getClientMountSnapshot,
    getServerMountSnapshot
  );

  const [country, setCountry] = useState<string>(DEFAULT_COUNTRY);
  const [city, setCity] = useState<string>(DEFAULT_CITY);
  const [dateIso, setDateIso] = useState<string>(() => getTodayIsoDate());
  const [school, setSchool] = useState<AsrSchoolMode>("hanafi");
  const [use24Hour, setUse24Hour] = useState<boolean>(false);

  const [rawTimings, setRawTimings] = useState<Record<
    PrayerSlot["key"],
    string
  > | null>(null);
  const [readableDate, setReadableDate] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [copied, setCopied] = useState<boolean>(false);
  const [paidModalOpen, setPaidModalOpen] = useState<boolean>(false);

  const openUpgradePrompt = useCallback(() => {
    if (onUpgradeClick) {
      onUpgradeClick();
      return;
    }
    setPaidModalOpen(true);
  }, [onUpgradeClick]);

  const effectiveSchool: AsrSchoolMode = isPro ? school : "hanafi";
  const effectiveUse24Hour = isPro ? use24Hour : false;

  const fetchPrayerTimes = useCallback(
    async (
      targetCountry: string,
      targetCity: string,
      targetDateIso: string,
      targetSchool: AsrSchoolMode,
      signal?: AbortSignal
    ) => {
      const trimmedCountry = targetCountry.trim();
      const trimmedCity = targetCity.trim();
      const apiDate = isoToApiDate(targetDateIso);

      if (!trimmedCountry || !trimmedCity) {
        setRawTimings(null);
        setReadableDate("");
        setError("Please enter both Country and City.");
        return;
      }

      if (!apiDate) {
        setRawTimings(null);
        setReadableDate("");
        setError("Please select a valid Date.");
        return;
      }

      setLoading(true);
      setError("");

      try {
        const schoolParam = targetSchool === "hanafi" ? "1" : "0";
        const url = `https://api.aladhan.com/v1/timingsByCity/${apiDate}?city=${encodeURIComponent(
          trimmedCity
        )}&country=${encodeURIComponent(
          trimmedCountry
        )}&method=1&school=${schoolParam}`;

        const response = await fetch(url, {
          signal,
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const payload = (await response.json()) as {
          code?: number;
          status?: string;
          data?: {
            timings?: Record<string, string>;
            date?: { readable?: string };
          };
        };

        const timings = payload?.data?.timings;
        if (payload?.code !== 200 || !timings) {
          throw new Error("Location not found");
        }

        setRawTimings({
          Fajr: cleanApiTime(timings.Fajr),
          Dhuhr: cleanApiTime(timings.Dhuhr),
          Asr: cleanApiTime(timings.Asr),
          Maghrib: cleanApiTime(timings.Maghrib),
          Isha: cleanApiTime(timings.Isha),
        });
        setReadableDate(payload?.data?.date?.readable ?? targetDateIso);
        setError("");
      } catch (err) {
        if ((err as { name?: string })?.name === "AbortError") {
          return;
        }
        setRawTimings(null);
        setReadableDate("");
        setError(
          "Could not fetch prayer times. Check Country, City, or your internet connection."
        );
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    if (!mounted) return;
    const controller = new AbortController();
    const timerId = window.setTimeout(() => {
      void fetchPrayerTimes(
        country,
        city,
        dateIso,
        effectiveSchool,
        controller.signal
      );
    }, 300);

    return () => {
      window.clearTimeout(timerId);
      controller.abort();
    };
  }, [mounted, country, city, dateIso, effectiveSchool, fetchPrayerTimes]);

  const slots = useMemo<PrayerSlot[]>(() => {
    const order: Array<{ key: PrayerSlot["key"]; label: string }> = [
      { key: "Fajr", label: "Fajr" },
      { key: "Dhuhr", label: "Dhuhr" },
      { key: "Asr", label: "Asr" },
      { key: "Maghrib", label: "Maghrib" },
      { key: "Isha", label: "Isha" },
    ];

    return order.map(({ key, label }) => {
      const time24 = rawTimings?.[key] ?? "--:--";
      return {
        key,
        label,
        time24,
        timeFormatted:
          time24 === "--:--" ? "--:--" : formatPrayerTime(time24, effectiveUse24Hour),
      };
    });
  }, [rawTimings, effectiveUse24Hour]);

  const handleSchoolChange = useCallback(
    (nextSchool: AsrSchoolMode) => {
      if (!isPro && nextSchool !== "hanafi") {
        openUpgradePrompt();
        return;
      }
      setSchool(nextSchool);
    },
    [isPro, openUpgradePrompt]
  );

  const handleToggle24Hour = useCallback(() => {
    if (!isPro) {
      openUpgradePrompt();
      return;
    }
    setUse24Hour((prev) => !prev);
  }, [isPro, openUpgradePrompt]);

  const handleCopySchedule = useCallback(async () => {
    if (!rawTimings) return;
    const lines = slots.map((s) => `${s.label}: ${s.timeFormatted}`);
    const header = `Prayer Times — ${city.trim()}, ${country.trim()} (${
      readableDate || dateIso
    })`;
    const text = `${header}\n${lines.join(" | ")}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
    }
  }, [rawTimings, slots, city, country, readableDate, dateIso]);

  const handleReset = useCallback(() => {
    setCountry(DEFAULT_COUNTRY);
    setCity(DEFAULT_CITY);
    setDateIso(getTodayIsoDate());
    setSchool("hanafi");
    setUse24Hour(false);
    setError("");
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

  return {
    mounted,
    country,
    setCountry,
    city,
    setCity,
    dateIso,
    setDateIso,
    readableDate,
    school: effectiveSchool,
    use24Hour: effectiveUse24Hour,
    slots,
    loading,
    error,
    copied,
    isPro,
    paidModalOpen,
    openUpgradePrompt,
    handleSchoolChange,
    handleToggle24Hour,
    handleCopySchedule,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  };
}