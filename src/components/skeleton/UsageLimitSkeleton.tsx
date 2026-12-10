'use client';

export function UsageLimitSkeleton() {
  return (
    <section
      aria-busy="true"
      aria-label="Loading usage limit and quota"
      className="bg-zinc-50 dark:bg-[#171D34]"
    >
      <div className="mx-auto space-y-8 animate-pulse">
     
        <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-6">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 shrink-0 rounded-2xl bg-slate-200 dark:bg-slate-800" />
              <div className="space-y-2">
                <div className="h-6 w-40 rounded-lg bg-slate-200 dark:bg-slate-800 sm:w-48" />
                <div className="h-3.5 w-52 rounded-md bg-slate-200/80 dark:bg-slate-800/80 sm:w-64" />
              </div>
            </div>

            <div className="h-9 w-32 rounded-xl bg-slate-200 dark:bg-slate-800 sm:h-10 sm:w-36" />
          </div>
        </div>

       
        <div className="rounded-3xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-[#101828] sm:p-6 lg:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-3">
              <div className="h-11 w-11 shrink-0 rounded-2xl bg-zinc-200 dark:bg-zinc-800 sm:h-12 sm:w-12" />
              <div className="space-y-2">
                <div className="h-5 w-14 rounded-full bg-zinc-200 dark:bg-zinc-800" />
                <div className="h-6 w-44 rounded-lg bg-zinc-200 dark:bg-zinc-800 sm:w-52" />
              </div>
            </div>

            <div className="space-y-1.5 sm:text-right">
              <div className="h-3.5 w-24 rounded-md bg-zinc-200/80 dark:bg-zinc-800/80 sm:ml-auto" />
              <div className="h-8 w-28 rounded-lg bg-zinc-200 dark:bg-zinc-800 sm:ml-auto sm:h-9 sm:w-32" />
            </div>
          </div>

   
          <div className="mt-6">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <div className="h-3.5 w-24 rounded-md bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-3.5 w-32 rounded-md bg-zinc-200 dark:bg-zinc-800" />
            </div>

            <div className="h-2.5 w-full rounded-full bg-zinc-200 dark:bg-zinc-800 sm:h-3" />

            <div className="mt-3 h-3.5 w-64 max-w-full rounded-md bg-zinc-200/80 dark:bg-zinc-800/80 sm:w-80" />
          </div>
        </div>
      </div>
    </section>
  );
}