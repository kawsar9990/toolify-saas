"use client";

import {
  ArrowLeft,
  CalendarClock,
  Check,
  Copy,
  Crown,
  Lock,
  RotateCcw,
} from "lucide-react";
import {
  MEETING_TIME_PRESETS,
  MEETING_ZONES,
  MeetingZoneId,
  useTimeZoneMeetingConverter,
} from "./TimeZoneMeetingConverterLogic";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";

export default function TimeZoneMeetingConverterTool({
  backHref = "/category/device-tools",
  isPro = false,
  onUpgradeClick,
}: {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}) {
  const {
    mounted,
    sourceZoneId,
    meetingDate,
    setMeetingDate,
    meetingTime,
    setMeetingTime,
    use24Hour,
    convertedSlots,
    copied,
    isPro: proActive,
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
  } = useTimeZoneMeetingConverter({ backHref, isPro, onUpgradeClick });

  if (!mounted) {
    return <ToolLoader />;
  }

  return (
    <div className="min-h-dvh w-full overflow-x-hidden overflow-y-auto bg-sky-50/75 dark:bg-[#05121d] flex flex-col items-center justify-center py-6 px-4 sm:py-8 sm:px-6">
      <div className="flex w-full max-w-[540px] flex-col">
        <div className="flex w-full mb-3 items-center justify-between shrink-0">
          <button
            type="button"
            onClick={handleBackClick}
            aria-label="Back"
            className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium bg-white dark:bg-[#0b2133] text-slate-800 dark:text-sky-50 border border-sky-200/80 dark:border-sky-500/20 hover:bg-sky-50 dark:hover:bg-[#11314d] transition cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>

          {proActive ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-sky-800 dark:text-sky-300 bg-sky-500/15 dark:bg-sky-500/20 px-3 py-1.5 rounded-xl border border-sky-500/25">
              <Crown className="h-3.5 w-3.5 text-sky-500" />
              <span>Pro Active</span>
            </span>
          ) : (
            <button
              type="button"
              onClick={goToMembership}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-800 dark:text-sky-300 bg-sky-500/15 dark:bg-sky-500/20 px-3 py-1.5 rounded-xl border border-sky-500/30 hover:bg-sky-500/25 transition cursor-pointer"
            >
              <Crown className="h-3.5 w-3.5 text-sky-500" />
              <span>Pro Tools</span>
            </button>
          )}
        </div>

        <div
          suppressHydrationWarning
          className="flex w-full flex-col rounded-3xl px-5 pt-5 pb-6 sm:p-6 bg-white dark:bg-[#0b2133] text-slate-900 dark:text-sky-50 border border-sky-200/80 dark:border-sky-500/20 shadow-xl"
        >
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-sky-100 dark:border-sky-900/60">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-500 text-white dark:bg-sky-400 dark:text-slate-950 shrink-0">
                <CalendarClock className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-bold tracking-tight truncate">
                  Time Zone Meeting Converter
                </h1>
                <p className="text-xs text-slate-500 dark:text-sky-200/70 truncate">
                  Compare meeting times across time zones with day shift info
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold border border-sky-200/80 dark:border-sky-800/70 bg-sky-50/60 dark:bg-[#071724] text-slate-700 dark:text-sky-200 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-sky-200/80 mb-1">
                Host Time Zone
              </label>
              <select
                value={sourceZoneId}
                onChange={(e) =>
                  handleSourceZoneChange(e.target.value as MeetingZoneId)
                }
                aria-label="Host time zone"
                className="w-full h-10 rounded-xl bg-sky-50/70 dark:bg-[#071724] border border-sky-200/80 dark:border-sky-800/70 px-2.5 text-xs font-bold text-slate-900 dark:text-sky-50 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
              >
                {MEETING_ZONES.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.label}
                    {!proActive && z.proOnly ? " (Pro)" : ""}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-sky-200/80 mb-1">
                Meeting Date
              </label>
              <input
                type="date"
                value={meetingDate}
                onChange={(e) => setMeetingDate(e.target.value)}
                aria-label="Meeting date"
                className="w-full h-10 rounded-xl bg-sky-50/70 dark:bg-[#071724] border border-sky-200/80 dark:border-sky-800/70 px-2.5 text-xs font-mono font-bold text-slate-900 dark:text-sky-50 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-sky-200/80 mb-1">
                Meeting Time
              </label>
              <input
                type="time"
                value={meetingTime}
                onChange={(e) => setMeetingTime(e.target.value)}
                aria-label="Meeting time"
                className="w-full h-10 rounded-xl bg-sky-50/70 dark:bg-[#071724] border border-sky-200/80 dark:border-sky-800/70 px-2.5 text-xs font-mono font-bold text-slate-900 dark:text-sky-50 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
              />
            </div>
          </div>

          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {MEETING_TIME_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectTimePreset(preset.id)}
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border transition cursor-pointer ${
                    meetingTime === preset.id
                      ? "bg-sky-500 text-white border-sky-500 dark:bg-sky-400 dark:text-slate-950"
                      : "bg-sky-50 dark:bg-[#071724] text-sky-900 dark:text-sky-200 border-sky-200/80 dark:border-sky-800/70 hover:bg-sky-100 dark:hover:bg-[#11314d]"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleToggle24Hour}
              className={`px-2.5 py-1 rounded-xl text-[11px] font-bold inline-flex items-center gap-1 border transition cursor-pointer ${
                use24Hour
                  ? "bg-sky-500 text-white border-sky-500 dark:bg-sky-400 dark:text-slate-950"
                  : "bg-sky-50 dark:bg-[#071724] text-sky-900 dark:text-sky-200 border-sky-200/80 dark:border-sky-800/70"
              }`}
            >
              <span>{use24Hour ? "24H" : "12H"}</span>
              {!proActive && <Lock className="h-2.5 w-2.5 text-sky-500" />}
            </button>
          </div>

          <div className="mt-4 space-y-2 max-h-72 overflow-y-auto pr-0.5">
            {convertedSlots.map((slot) => {
              const isHost = slot.id === sourceZoneId;
              return (
                <div
                  key={slot.id}
                  onClick={slot.locked ? openUpgradePrompt : undefined}
                  className={`rounded-2xl border p-3 flex items-center justify-between gap-3 transition ${
                    slot.locked
                      ? "bg-sky-50/40 dark:bg-[#071724]/60 border-sky-200/60 dark:border-sky-900/60 opacity-75 cursor-pointer"
                      : isHost
                        ? "bg-sky-100/80 dark:bg-[#11314d] border-sky-300 dark:border-sky-600/60"
                        : "bg-sky-50/75 dark:bg-[#071724] border-sky-200/80 dark:border-sky-800/70"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-slate-900 dark:text-sky-50 truncate">
                        {slot.label}
                      </span>
                      <span className="text-[10px] font-mono font-semibold text-sky-700 dark:text-sky-300">
                        {slot.offsetLabel}
                      </span>
                      {isHost && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-sky-500 text-white dark:bg-sky-400 dark:text-slate-950">
                          Host
                        </span>
                      )}
                      {slot.locked && (
                        <Lock className="h-3 w-3 text-sky-500 shrink-0" />
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-sky-200/70 mt-0.5">
                      {slot.dateFormatted} · {slot.dayShiftLabel}
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="font-mono text-sm font-extrabold text-sky-800 dark:text-sky-200 tabular-nums">
                      {slot.locked ? "Pro Zone" : slot.timeFormatted}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => void handleCopyMeeting()}
            className="mt-4 h-10 w-full rounded-xl bg-sky-500 hover:bg-sky-600 dark:bg-sky-400 dark:hover:bg-sky-300 text-white dark:text-slate-950 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-950" />
                <span>Copied Meeting Times</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy Converted Times</span>
              </>
            )}
          </button>
        </div>
      </div>

      {paidModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-[380px] rounded-3xl bg-white dark:bg-[#0b2133] border border-sky-200 dark:border-sky-700/60 p-6 shadow-2xl text-slate-900 dark:text-sky-50">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-500/15 text-sky-500 mb-3">
              <Crown className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-bold">Upgrade to Toolify Pro</h2>
            <p className="text-xs text-slate-600 dark:text-sky-200/75 mt-1.5 leading-relaxed">
              Unlock extra time zones (Dubai, Singapore, Sydney, Berlin) and
              24-hour format with Toolify Pro.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={closePaidModal}
                className="flex-1 h-10 rounded-xl text-xs font-semibold border border-sky-200 dark:border-sky-800 text-slate-700 dark:text-sky-200 hover:bg-sky-50 dark:hover:bg-[#11314d] cursor-pointer"
              >
                Maybe Later
              </button>
              <button
                type="button"
                onClick={goToMembership}
                className="flex-1 h-10 rounded-xl text-xs font-bold bg-sky-500 hover:bg-sky-600 dark:bg-sky-400 text-white dark:text-slate-950 cursor-pointer"
              >
                View Pro Plans
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}