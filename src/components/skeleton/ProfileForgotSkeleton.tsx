export default function ForgotPasswordSkeleton() {
  return (
    <div className="w-full space-y-5 animate-pulse sm:space-y-6">
    
      <div className="flex items-center gap-3.5 rounded-[22px] border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:gap-4 sm:p-7">
        <div className="h-11 w-11 shrink-0 rounded-2xl bg-gray-200 dark:bg-gray-700 sm:h-12 sm:w-12" />
        <div className="min-w-0 flex-1 space-y-2">
          <div className="h-5 w-40 max-w-full rounded-md bg-gray-200 dark:bg-gray-700 sm:h-6 sm:w-48" />
          <div className="h-3.5 w-full max-w-[650px] rounded-md bg-gray-100 dark:bg-gray-800 sm:h-4" />
        </div>
      </div>

   
      <div className="rounded-[22px] border border-gray-200 bg-white p-2.5 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-4">
        <div className="grid grid-cols-3 gap-2">
          {[1, 2, 3].map((step) => (
            <div
              key={step}
              className="flex h-10 items-center justify-center rounded-full bg-gray-100 px-2 dark:bg-gray-800 sm:h-11"
            >
              <div className="h-3 w-16 max-w-full rounded-full bg-gray-200 dark:bg-gray-700 sm:w-20" />
            </div>
          ))}
        </div>
      </div>

    
      <div className="rounded-[22px] border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-7">
        <div className="mb-6 flex items-center gap-3.5 sm:mb-7 sm:gap-4">
          <div className="h-11 w-11 shrink-0 rounded-2xl bg-gray-200 dark:bg-gray-700 sm:h-12 sm:w-12" />
          <div className="min-w-0 flex-1 space-y-2">
            <div className="h-5 w-40 max-w-full rounded-md bg-gray-200 dark:bg-gray-700 sm:h-6 sm:w-48" />
            <div className="h-3.5 w-full max-w-[650px] rounded-md bg-gray-100 dark:bg-gray-800 sm:h-4" />
          </div>
        </div>

        <div className="mb-5 space-y-2">
          <div className="h-4 w-28 rounded bg-gray-200 dark:bg-gray-700" />
          <div className="flex h-[50px] items-center justify-between rounded-2xl border border-gray-200 px-3.5 dark:border-gray-700 sm:h-[52px] sm:px-4">
            <div className="h-4 w-36 max-w-[70%] rounded bg-gray-100 dark:bg-gray-800" />
            <div className="h-5 w-5 shrink-0 rounded bg-gray-200 dark:bg-gray-700" />
          </div>
        </div>

        <div className="space-y-2">
          <div className="h-4 w-28 rounded bg-gray-200 dark:bg-gray-700" />
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="h-[50px] w-full rounded-2xl bg-gray-200 dark:bg-gray-700 sm:h-[52px] sm:w-[200px] sm:shrink-0" />
            <div className="h-[46px] w-full rounded-2xl bg-gray-100 dark:bg-gray-800 sm:h-[52px] sm:w-[54px] sm:shrink-0" />
            <div className="h-[50px] min-w-0 flex-1 rounded-2xl border border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800 sm:h-[52px]" />
          </div>
        </div>

        <div className="my-5 h-px w-full bg-gray-100 dark:bg-gray-800" />

        <div className="flex flex-col-reverse gap-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <div className="flex h-11 items-center gap-2">
            <div className="h-5 w-5 shrink-0 rounded bg-gray-200 dark:bg-gray-700" />
            <div className="h-4 w-32 rounded bg-gray-200 dark:bg-gray-700" />
          </div>
          <div className="h-[50px] w-full rounded-2xl bg-gray-200 dark:bg-gray-700 sm:h-[52px] sm:w-[182px]" />
        </div>
      </div>
    </div>
  );
}