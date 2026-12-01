"use client";

export default function ForgotPasswordSkeleton() {
  return (
    <div
      aria-label="Loading forgot password form"
      className="w-full space-y-6 animate-pulse"
    >
      <div className="space-y-2">
        <div className="h-7 w-52 rounded-lg bg-slate-200 dark:bg-slate-800" />
        <div className="h-4 w-72 max-w-full rounded-md bg-slate-200 dark:bg-slate-800" />
      </div>

      <div className="space-y-2">
        <div className="h-3.5 w-28 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="h-11 w-full rounded-xl bg-slate-200 dark:bg-slate-800" />
      </div>

      <div className="space-y-2">
        <div className="h-3.5 w-36 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="h-11 w-44 shrink-0 rounded-xl bg-slate-200 dark:bg-slate-800" />
          <div className="h-11 w-full rounded-xl bg-slate-200 dark:bg-slate-800" />
        </div>
      </div>

      <div className="h-12 w-full rounded-xl bg-slate-200 dark:bg-slate-800" />
    </div>
  );
}