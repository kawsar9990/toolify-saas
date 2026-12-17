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

export type MeetingZoneId =
  | "dhaka"
  | "ny"
  | "london"
  | "tokyo"
  | "dubai"
  | "singapore"
  | "sydney"
  | "berlin";

export interface MeetingZoneMeta {
  id: MeetingZoneId;
  label: string;
  shortLabel: string;
  timeZone: string;
  proOnly?: boolean;
}

export interface ConvertedMeetingSlot {
  id: MeetingZoneId;
  label: string;
  shortLabel: string;
  timeZone: string;
  timeFormatted: string;
  dateFormatted: string;
  dayShiftLabel: string;
  offsetLabel: string;
  locked: boolean;
}

export interface UseTimeZoneMeetingConverterOptions {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}

export const MEETING_ZONES: MeetingZoneMeta[] = [
  {
    id: "dhaka",
    label: "Dhaka",
    shortLabel: "Dhaka",
    timeZone: "Asia/Dhaka",
  },
  {
    id: "ny",
    label: "New York",
    shortLabel: "NY",
    timeZone: "America/New_York",
  },
  {
    id: "london",
    label: "London",
    shortLabel: "London",
    timeZone: "Europe/London",
  },
  {
    id: "tokyo",
    label: "Tokyo",
    shortLabel: "Tokyo",
    timeZone: "Asia/Tokyo",
  },
  {
    id: "dubai",
    label: "Dubai",
    shortLabel: "Dubai",
    timeZone: "Asia/Dubai",
    proOnly: true,
  },
  {
    id: "singapore",
    label: "Singapore",
    shortLabel: "SG",
    timeZone: "Asia/Singapore",
    proOnly: true,
  },
  {
    id: "sydney",
    label: "Sydney",
    shortLabel: "Sydney",
    timeZone: "Australia/Sydney",
    proOnly: true,
  },
  {
    id: "berlin",
    label: "Berlin",
    shortLabel: "Berlin",
    timeZone: "Europe/Berlin",
    proOnly: true,
  },
];

export const MEETING_TIME_PRESETS = [
  { id: "09:00", label: "9:00 AM" },
  { id: "14:00", label: "2:00 PM" },
  { id: "18:00", label: "6:00 PM" },
  { id: "21:00", label: "9:00 PM" },
];

function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getZoneParts(
  utcDate: Date,
  timeZone: string
): {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
} {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  const parts = formatter.formatToParts(utcDate);
  const map: Record<string, string> = {};
  for (const p of parts) {
    if (p.type !== "literal") {
      map[p.type] = p.value;
    }
  }

  return {
    year: Number(map.year ?? 2026),
    month: Number(map.month ?? 1),
    day: Number(map.day ?? 1),
    hour: Number(map.hour ?? 0) % 24,
    minute: Number(map.minute ?? 0),
  };
}

function getZoneOffsetMinutes(utcDate: Date, timeZone: string): number {
  const zp = getZoneParts(utcDate, timeZone);
  const zonedAsUtcMs = Date.UTC(
    zp.year,
    zp.month - 1,
    zp.day,
    zp.hour,
    zp.minute,
    0
  );
  const actualUtcMinuteMs =
    Date.UTC(
      utcDate.getUTCFullYear(),
      utcDate.getUTCMonth(),
      utcDate.getUTCDate(),
      utcDate.getUTCHours(),
      utcDate.getUTCMinutes(),
      0
    );
  return Math.round((zonedAsUtcMs - actualUtcMinuteMs) / 60000);
}

function formatOffsetLabel(offsetMinutes: number): string {
  const sign = offsetMinutes >= 0 ? "+" : "-";
  const abs = Math.abs(offsetMinutes);
  const hrs = Math.floor(abs / 60);
  const mins = abs % 60;
  return mins === 0
    ? `GMT${sign}${hrs}`
    : `GMT${sign}${hrs}:${String(mins).padStart(2, "0")}`;
}

function zonedDateTimeToUtc(
  dateIso: string,
  timeHhMm: string,
  sourceTimeZone: string
): Date {
  const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateIso.trim());
  const timeMatch = /^(\d{1,2}):(\d{2})$/.exec(timeHhMm.trim());

  const now = new Date();
  const year = dateMatch ? Number(dateMatch[1]) : now.getFullYear();
  const month = dateMatch ? Number(dateMatch[2]) : now.getMonth() + 1;
  const day = dateMatch ? Number(dateMatch[3]) : now.getDate();

  const rawHour = timeMatch ? Number(timeMatch[1]) : 10;
  const rawMinute = timeMatch ? Number(timeMatch[2]) : 0;
  const hour = Math.max(0, Math.min(23, Number.isFinite(rawHour) ? rawHour : 10));
  const minute = Math.max(
    0,
    Math.min(59, Number.isFinite(rawMinute) ? rawMinute : 0)
  );

  const initialUtcMs = Date.UTC(year, month - 1, day, hour, minute, 0);
  const firstOffset = getZoneOffsetMinutes(new Date(initialUtcMs), sourceTimeZone);
  const refinedUtcMs = initialUtcMs - firstOffset * 60000;
  const secondOffset = getZoneOffsetMinutes(new Date(refinedUtcMs), sourceTimeZone);

  if (secondOffset !== firstOffset) {
    return new Date(initialUtcMs - secondOffset * 60000);
  }
  return new Date(refinedUtcMs);
}

function formatSlotDisplay(
  utcDate: Date,
  targetTimeZone: string,
  sourceDayKey: string,
  use24Hour: boolean
): {
  timeFormatted: string;
  dateFormatted: string;
  dayShiftLabel: string;
  offsetLabel: string;
} {
  const timeFormatter = new Intl.DateTimeFormat("en-US", {
    timeZone: targetTimeZone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: !use24Hour,
  });

  const dateFormatter = new Intl.DateTimeFormat("en-US", {
    timeZone: targetTimeZone,
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  const zp = getZoneParts(utcDate, targetTimeZone);
  const targetDayKey = `${zp.year}-${String(zp.month).padStart(2, "0")}-${String(
    zp.day
  ).padStart(2, "0")}`;

  const sourceDayUtc = Date.parse(`${sourceDayKey}T00:00:00Z`);
  const targetDayUtc = Date.parse(`${targetDayKey}T00:00:00Z`);
  let dayShiftLabel = "Same day";
  if (Number.isFinite(sourceDayUtc) && Number.isFinite(targetDayUtc)) {
    const diffDays = Math.round((targetDayUtc - sourceDayUtc) / 86400000);
    if (diffDays > 0) dayShiftLabel = `+${diffDays}d next day`;
    else if (diffDays < 0) dayShiftLabel = `${diffDays}d prev day`;
  }

  const offsetMinutes = getZoneOffsetMinutes(utcDate, targetTimeZone);

  return {
    timeFormatted: timeFormatter.format(utcDate),
    dateFormatted: dateFormatter.format(utcDate),
    dayShiftLabel,
    offsetLabel: formatOffsetLabel(offsetMinutes),
  };
}

export function useTimeZoneMeetingConverter(
  optionsOrBackHref:
    | UseTimeZoneMeetingConverterOptions
    | string = "/category/device-tools"
) {
  const normalized = useMemo<UseTimeZoneMeetingConverterOptions>(() => {
    if (typeof optionsOrBackHref === "string") {
      return { backHref: optionsOrBackHref, isPro: false };
    }
    return {
      backHref: optionsOrBackHref.backHref ?? "/category/device-tools",
      isPro: optionsOrBackHref.isPro ?? false,
      onUpgradeClick: optionsOrBackHref.onUpgradeClick,
    };
  }, [optionsOrBackHref]);

  const backHref = normalized.backHref ?? "/category/device-tools";
  const isPro = normalized.isPro ?? false;
  const onUpgradeClick = normalized.onUpgradeClick;

  const router = useRouter();
  const mounted = useSyncExternalStore(
    subscribeToMount,
    getClientMountSnapshot,
    getServerMountSnapshot
  );

  const [sourceZoneId, setSourceZoneId] = useState<MeetingZoneId>("dhaka");
  const [meetingDate, setMeetingDate] = useState<string>(() => getTodayIsoDate());
  const [meetingTime, setMeetingTime] = useState<string>("10:00");
  const [use24Hour, setUse24Hour] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [paidModalOpen, setPaidModalOpen] = useState<boolean>(false);

  const openUpgradePrompt = useCallback(() => {
    if (onUpgradeClick) {
      onUpgradeClick();
      return;
    }
    setPaidModalOpen(true);
  }, [onUpgradeClick]);

  const effectiveSourceZoneId: MeetingZoneId = useMemo(() => {
    const meta = MEETING_ZONES.find((z) => z.id === sourceZoneId);
    if (!isPro && meta?.proOnly) return "dhaka";
    return sourceZoneId;
  }, [sourceZoneId, isPro]);

  const effectiveUse24Hour = isPro ? use24Hour : false;

  const sourceZoneMeta = useMemo(
    () =>
      MEETING_ZONES.find((z) => z.id === effectiveSourceZoneId) ??
      MEETING_ZONES[0],
    [effectiveSourceZoneId]
  );

  const utcInstant = useMemo(
    () =>
      zonedDateTimeToUtc(meetingDate, meetingTime, sourceZoneMeta.timeZone),
    [meetingDate, meetingTime, sourceZoneMeta.timeZone]
  );

  const sourceParts = useMemo(
    () => getZoneParts(utcInstant, sourceZoneMeta.timeZone),
    [utcInstant, sourceZoneMeta.timeZone]
  );

  const sourceDayKey = `${sourceParts.year}-${String(
    sourceParts.month
  ).padStart(2, "0")}-${String(sourceParts.day).padStart(2, "0")}`;

  const convertedSlots = useMemo<ConvertedMeetingSlot[]>(() => {
    return MEETING_ZONES.map((zone) => {
      const locked = !isPro && Boolean(zone.proOnly);
      const display = formatSlotDisplay(
        utcInstant,
        zone.timeZone,
        sourceDayKey,
        effectiveUse24Hour
      );
      return {
        id: zone.id,
        label: zone.label,
        shortLabel: zone.shortLabel,
        timeZone: zone.timeZone,
        timeFormatted: display.timeFormatted,
        dateFormatted: display.dateFormatted,
        dayShiftLabel: display.dayShiftLabel,
        offsetLabel: display.offsetLabel,
        locked,
      };
    });
  }, [utcInstant, sourceDayKey, effectiveUse24Hour, isPro]);

  const handleSourceZoneChange = useCallback(
    (nextId: MeetingZoneId) => {
      const meta = MEETING_ZONES.find((z) => z.id === nextId);
      if (!isPro && meta?.proOnly) {
        openUpgradePrompt();
        return;
      }
      setSourceZoneId(nextId);
    },
    [isPro, openUpgradePrompt]
  );

  const handleSelectTimePreset = useCallback((hhMm: string) => {
    setMeetingTime(hhMm);
  }, []);

  const handleToggle24Hour = useCallback(() => {
    if (!isPro) {
      openUpgradePrompt();
      return;
    }
    setUse24Hour((prev) => !prev);
  }, [isPro, openUpgradePrompt]);

  const handleCopyMeeting = useCallback(async () => {
    const visibleSlots = convertedSlots.filter((s) => !s.locked);
    const lines = visibleSlots.map(
      (s) =>
        `${s.label} (${s.offsetLabel}): ${s.timeFormatted} (${s.dateFormatted}, ${s.dayShiftLabel})`
    );
    const summary = `Meeting Time (${sourceZoneMeta.label}):\n${lines.join("\n")}`;
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
    }
  }, [convertedSlots, sourceZoneMeta.label]);

  const handleReset = useCallback(() => {
    setSourceZoneId("dhaka");
    setMeetingDate(getTodayIsoDate());
    setMeetingTime("10:00");
    setUse24Hour(false);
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
    sourceZoneId: effectiveSourceZoneId,
    meetingDate,
    setMeetingDate,
    meetingTime,
    setMeetingTime,
    use24Hour: effectiveUse24Hour,
    convertedSlots,
    copied,
    isPro,
    paidModalOpen,
    openUpgradePrompt,
    handleSourceZoneChange,
    handleSelectTimePreset,
    handleToggle24Hour,
    handleCopyMeeting,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  };
}