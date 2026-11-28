"use client";

export default function AuthFormSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="w-full space-y-5 rounded-3xl border border-slate-200/80 bg-white/80 p-6 shadow-sm backdrop-blur-xs dark:border-white/10 dark:bg-slate-900/60 sm:p-8"
    >
      <div className="space-y-2">
        <div className="h-7 w-44 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />
        <div className="h-4 w-64 animate-pulse rounded-md bg-slate-200/80 dark:bg-slate-800/80" />
      </div>

      <div className="space-y-4 pt-2">
        <div className="space-y-2">
          <div className="h-4 w-20 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-11 w-full animate-pulse rounded-xl bg-slate-200/80 dark:bg-slate-800/80" />
        </div>

        <div className="space-y-2">
          <div className="h-4 w-24 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-11 w-full animate-pulse rounded-xl bg-slate-200/80 dark:bg-slate-800/80" />
        </div>

        <div className="h-11 w-full animate-pulse rounded-xl bg-indigo-500/25 dark:bg-indigo-500/20" />
      </div>
    </div>
  );
}