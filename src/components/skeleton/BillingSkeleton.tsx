"use client";

export default function BillingSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5 sm:items-center">

            <div className="h-12 w-12 shrink-0 rounded-2xl bg-slate-200 dark:bg-slate-800" />

            <div className="space-y-2.5">
     
              <div className="flex flex-wrap items-center gap-2">
                <div className="h-5 w-36 rounded-md bg-slate-200 dark:bg-slate-800" />
                <div className="h-5 w-16 rounded-full bg-slate-200 dark:bg-slate-800" />
              </div>
     
              <div className="h-4 w-56 max-w-full rounded-md bg-slate-200/80 dark:bg-slate-800/80 sm:w-80" />
            </div>
          </div>

          
          <div className="h-10 w-full rounded-xl bg-slate-200 dark:bg-slate-800 sm:w-32" />
        </div>
      </div>

     
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
       
        <div className="flex items-center gap-2.5 border-b border-slate-200/80 pb-4 dark:border-slate-800">
          <div className="h-5 w-5 rounded-md bg-slate-200 dark:bg-slate-800" />
          <div className="h-5 w-48 rounded-md bg-slate-200 dark:bg-slate-800" />
        </div>

      
        <div className="mt-4 space-y-3 sm:hidden">
          {[1, 2, 3].map((row) => (
            <div
              key={row}
              className="space-y-2.5 rounded-xl border border-slate-100 p-4 dark:border-slate-800/80"
            >
              <div className="flex items-center justify-between">
                <div className="h-4 w-24 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-5 w-14 rounded-full bg-slate-200 dark:bg-slate-800" />
              </div>
              <div className="h-4 w-36 rounded bg-slate-200/80 dark:bg-slate-800/80" />
              <div className="flex items-center justify-between pt-1">
                <div className="h-3 w-28 rounded bg-slate-200/70 dark:bg-slate-800/70" />
                <div className="h-4 w-14 rounded bg-slate-200 dark:bg-slate-800" />
              </div>
            </div>
          ))}
        </div>

      
        <div className="mt-4 hidden overflow-x-auto sm:block">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800">
                <th className="py-3 pr-4">
                  <div className="h-3 w-12 rounded bg-slate-200 dark:bg-slate-800" />
                </th>
                <th className="py-3 pr-4">
                  <div className="h-3 w-20 rounded bg-slate-200 dark:bg-slate-800" />
                </th>
                <th className="py-3 pr-4">
                  <div className="h-3 w-28 rounded bg-slate-200 dark:bg-slate-800" />
                </th>
                <th className="py-3 pr-4">
                  <div className="h-3 w-16 rounded bg-slate-200 dark:bg-slate-800" />
                </th>
                <th className="py-3 text-right">
                  <div className="ml-auto h-3 w-14 rounded bg-slate-200 dark:bg-slate-800" />
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {[1, 2, 3, 4].map((row) => (
                <tr key={row}>
                  <td className="py-3.5 pr-4">
                    <div className="h-4 w-24 rounded bg-slate-200/80 dark:bg-slate-800/80" />
                  </td>
                  <td className="py-3.5 pr-4">
                    <div className="h-4 w-32 rounded bg-slate-200 dark:bg-slate-800" />
                  </td>
                  <td className="py-3.5 pr-4">
                    <div className="h-4 w-28 rounded bg-slate-200/70 dark:bg-slate-800/70" />
                  </td>
                  <td className="py-3.5 pr-4">
                    <div className="h-4 w-14 rounded bg-slate-200 dark:bg-slate-800" />
                  </td>
                  <td className="py-3.5 text-right">
                    <div className="ml-auto h-5 w-16 rounded-full bg-slate-200 dark:bg-slate-800" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}