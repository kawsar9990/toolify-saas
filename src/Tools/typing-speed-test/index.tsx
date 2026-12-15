"use client";

import {
  ArrowLeft,
  Crown,
  Keyboard,
  Lock,
  RefreshCw,
  Timer,
  X,
} from "lucide-react";
import { useTypingTest, type DurationOptionSec } from "./TypingTestLogic";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";

export default function TypingTestTool({
  backHref = "/categories/utility-tools",
  isPro: propIsPro = false,
}: {
  backHref?: string;
  isPro?: boolean;
}) {
  const {
    mounted,
    activePassage,
    durationSec,
    timeLeft,
    isRunning,
    isFinished,
    typedText,
    summary,
    isPro,
    paidModalOpen,
    inputRef,
    handleBackClick,
    handleSelectDuration,
    handleNewTest,
    handleTypingChange,
    goToMembership,
    closePaidModal,
  } = useTypingTest({ backHref, isPro: propIsPro });

  if (!mounted) {
    return <ToolLoader />;
  }

  const durations: DurationOptionSec[] = [30, 60, 120];

  return (
    <div className="min-h-dvh w-full overflow-x-hidden overflow-y-auto bg-emerald-50/60 dark:bg-slate-950 flex flex-col sm:items-center sm:justify-center sm:py-8 sm:px-6">
      <div className="flex min-h-dvh w-full flex-col sm:min-h-0 sm:max-w-[780px]">
   
        <div className="flex w-full px-5 pt-4 sm:px-0 sm:pt-0 mb-3 items-center justify-between shrink-0">
          <button
            type="button"
            onClick={handleBackClick}
            aria-label="Back"
            className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border border-emerald-200/80 dark:border-slate-800 hover:bg-emerald-50/60 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>

         
          <button
            type="button"
            onClick={handleNewTest}
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600 text-white transition cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
            <span>New Test</span>
          </button>
        </div>

      
        <div
          suppressHydrationWarning
          className="flex flex-1 w-full flex-col justify-between sm:flex-none sm:rounded-3xl px-5 pt-5 pb-7 sm:p-7 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border-t sm:border border-emerald-200/70 dark:border-slate-800 sm:shadow-xl"
        >
          
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-600 text-white dark:bg-emerald-500 shrink-0">
                <Keyboard className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-lg sm:text-xl font-bold tracking-tight">
                  Typing Speed & Points
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Smooth practice across desktop and mobile
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-2">
              <div className="inline-flex items-center gap-1.5">
                {durations.map((sec) => {
                  const isProTimer = sec === 60 || sec === 120;
                  const locked = isProTimer && !isPro;
                  const active = durationSec === sec;
                  return (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => handleSelectDuration(sec)}
                      className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold border transition cursor-pointer ${
                        active
                          ? "border-emerald-600 bg-emerald-600 text-white dark:bg-emerald-500 dark:border-emerald-500"
                          : "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:border-emerald-400"
                      }`}
                    >
                      <span>{sec}s</span>
                      {locked && <Lock className="h-3 w-3 text-amber-400" />}
                    </button>
                  );
                })}
              </div>

              <div className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-800 dark:text-slate-100">
                <Timer className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>{timeLeft}s</span>
                <span className="text-slate-400">•</span>
                <span className="text-emerald-700 dark:text-emerald-300">
                  {isRunning ? "Running" : isFinished ? "Finished" : "Ready"}
                </span>
              </div>
            </div>
          </div>

   
          {!isFinished ? (
            <div className="mt-5 space-y-4">
              <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-2.5">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <span>Passage: {activePassage.title}</span>
                  <span>
                    {typedText.length}/{activePassage.text.length} chars
                  </span>
                </div>

                <p className="text-sm sm:text-base leading-relaxed font-medium select-none break-words">
                  {activePassage.text.split("").map((char, idx) => {
                    let colorClass = "text-slate-500 dark:text-slate-400";
                    if (idx < typedText.length) {
                      colorClass =
                        typedText[idx] === char
                          ? "text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 rounded-[2px]"
                          : "text-rose-600 dark:text-rose-400 bg-rose-500/15 rounded-[2px]";
                    } else if (idx === typedText.length) {
                      colorClass =
                        "text-slate-900 dark:text-white underline decoration-2 decoration-emerald-500 underline-offset-4";
                    }

                    return (
                      <span key={idx} className={colorClass}>
                        {char}
                      </span>
                    );
                  })}
                </p>
              </div>

              <div>
                <label
                  htmlFor="typing-input-area"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 cursor-pointer"
                >
                  Start typing below (timer starts on first character)
                </label>
                <textarea
                  id="typing-input-area"
                  ref={inputRef}
                  rows={4}
                  value={typedText}
                  onChange={handleTypingChange}
                  autoCapitalize="off"
                  autoCorrect="off"
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="Type the passage here..."
                  className="w-full rounded-2xl p-3.5 sm:p-4 text-sm sm:text-base bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500 resize-none"
                />
              </div>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              <div className="rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800/60 p-4 sm:p-5">
                <h2 className="text-base sm:text-lg font-bold text-emerald-950 dark:text-emerald-100">
                  Time Up — Typing Summary
                </h2>
                <p className="text-xs text-emerald-800/80 dark:text-emerald-300/80 mt-0.5">
                  Passage: {activePassage.title}
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-4">
                  <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-3 text-center">
                    <p className="text-[11px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                      Time Spent
                    </p>
                    <p className="text-lg font-bold mt-1">
                      {summary.timeSpentSec}s
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-3 text-center">
                    <p className="text-[11px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                      Accuracy
                    </p>
                    <p className="text-lg font-bold mt-1">
                      {summary.accuracy}%
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-3 text-center">
                    <p className="text-[11px] font-semibold uppercase text-emerald-700 dark:text-emerald-400">
                      Points
                    </p>
                    <p className="text-lg font-bold text-emerald-700 dark:text-emerald-300 mt-1">
                      {summary.points}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-3 text-center">
                    <p className="text-[11px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                      WPM
                    </p>
                    <p className="text-lg font-bold mt-1">{summary.wpm}</p>
                  </div>

                  <div className="col-span-2 sm:col-span-1 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-3 text-center">
                    <p className="text-[11px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                      Errors
                    </p>
                    <p className="text-lg font-bold text-rose-600 dark:text-rose-400 mt-1">
                      {summary.errors}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

           {paidModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-[360px] rounded-3xl p-6 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-start justify-between gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
                <Crown className="h-5 w-5" />
              </div>
              <button
                type="button"
                onClick={closePaidModal}
                aria-label="Close modal"
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <h2 className="text-lg font-bold mt-4">Pro Typing Timers</h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
              Free mode includes the 30s typing test. Upgrade to Pro to unlock
              60s and 120s timer modes.
            </p>

            <div className="mt-5 flex items-center gap-2.5">
              <button
                type="button"
                onClick={closePaidModal}
                className="flex-1 h-11 rounded-xl text-xs font-semibold bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:opacity-90 transition cursor-pointer"
              >
                Keep 30s
              </button>
              <button
                type="button"
                onClick={goToMembership}
                className="flex-1 h-11 rounded-xl text-xs font-semibold bg-emerald-600 text-white dark:bg-emerald-500 hover:opacity-95 transition cursor-pointer"
              >
                Upgrade to Pro
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}