"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Calendar,
  CheckCircle2,
  CreditCard,
  Crown,
  Receipt,
  Sparkles,
} from "lucide-react";
import {
  fetchBillingOverviewAction,
  type PaymentHistoryItem,
} from "@/app/actions/membership";
import BillingSkeleton from "@/components/skeleton/BillingSkeleton";
import { useAppTranslation } from "@/hook/useAppTranslation";
import { FALLBACK_BILLING } from "@/data/profile/billing.fallback";

const NS = "billing";

export default function BillingPage() {
  const { text, lang } = useAppTranslation(NS);
  const pageText = FALLBACK_BILLING.billingPage;

  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [isPro, setIsPro] = useState(false);
  const [planCycle, setPlanCycle] = useState<string | null>(null);
  const [proExpiresAt, setProExpiresAt] = useState<string | null>(null);
  const [payments, setPayments] = useState<PaymentHistoryItem[]>([]);

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const res = await fetchBillingOverviewAction();
        if (!active) return;

        if (!res.authenticated) {
          router.replace("/login");
          return;
        }

        setIsPro(res.isPro);
        setPlanCycle(res.planCycle);
        setProExpiresAt(res.proExpiresAt);
        setPayments(res.payments ?? []);
      } catch (error) {
        console.error("Failed to fetch billing overview:", error);
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [router]);

  if (loading) {
    return <BillingSkeleton />;
  }

  const locale = lang === "bn" ? "bn-BD" : "en-US";

  const cycleLabel =
    planCycle === "yearly"
      ? text(
          "billingPage.subscriptionCard.cycleYearly",
          pageText.subscriptionCard.cycleYearly
        )
      : text(
          "billingPage.subscriptionCard.cycleMonthly",
          pageText.subscriptionCard.cycleMonthly
        );

  const proSubtitle = `${text(
    "billingPage.subscriptionCard.billingCycleTemplate",
    pageText.subscriptionCard.billingCycleTemplate
  ).replace("{{cycle}}", cycleLabel)}${
    proExpiresAt
      ? text(
          "billingPage.subscriptionCard.validUntilTemplate",
          pageText.subscriptionCard.validUntilTemplate
        ).replace("{{date}}", new Date(proExpiresAt).toLocaleDateString(locale))
      : ""
  }`;

  const getLocalizedCycle = (cycle?: string | null) => {
    if (!cycle) return "";
    if (cycle.toLowerCase() === "yearly") {
      return text(
        "billingPage.subscriptionCard.cycleYearly",
        pageText.subscriptionCard.cycleYearly
      );
    }
    if (cycle.toLowerCase() === "monthly") {
      return text(
        "billingPage.subscriptionCard.cycleMonthly",
        pageText.subscriptionCard.cycleMonthly
      );
    }
    return cycle;
  };

  const getLocalizedStatus = (status: string) => {
    const normalized = status.toLowerCase();
    if (normalized === "paid") {
      return text(
        "billingPage.historySection.statusLabels.paid",
        pageText.historySection.statusLabels.paid
      );
    }
    if (normalized === "pending") {
      return text(
        "billingPage.historySection.statusLabels.pending",
        pageText.historySection.statusLabels.pending
      );
    }
    return status;
  };

  const renderStatusBadge = (status: string) => (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
        status === "paid"
          ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
          : "bg-amber-500/15 text-amber-600 dark:text-amber-400"
      }`}
    >
      {getLocalizedStatus(status)}
    </span>
  );

  return (
    <div className="min-w-0 space-y-6">
     
      <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3.5">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl sm:h-12 sm:w-12 ${
                isPro
                  ? "bg-indigo-600/15 text-indigo-600 dark:text-indigo-400"
                  : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
              }`}
            >
              {isPro ? (
                <Crown className="h-5 w-5 sm:h-6 sm:w-6" />
              ) : (
                <CreditCard className="h-5 w-5 sm:h-6 sm:w-6" />
              )}
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-base font-bold text-slate-900 dark:text-white sm:text-lg">
                  {isPro
                    ? text(
                        "billingPage.subscriptionCard.proPlanTitle",
                        pageText.subscriptionCard.proPlanTitle
                      )
                    : text(
                        "billingPage.subscriptionCard.freePlanTitle",
                        pageText.subscriptionCard.freePlanTitle
                      )}
                </h1>
                {isPro ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {text(
                      "billingPage.subscriptionCard.activeBadge",
                      pageText.subscriptionCard.activeBadge
                    )}
                  </span>
                ) : (
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {text(
                      "billingPage.subscriptionCard.freeBadge",
                      pageText.subscriptionCard.freeBadge
                    )}
                  </span>
                )}
              </div>

              <p className="mt-1 break-words text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
                {isPro
                  ? proSubtitle
                  : text(
                      "billingPage.subscriptionCard.freeSubtitle",
                      pageText.subscriptionCard.freeSubtitle
                    )}
              </p>
            </div>
          </div>

          <Link
            href="/membership"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50/50 hover:text-indigo-700 dark:border-slate-800 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:border-indigo-500/40 dark:hover:bg-slate-800 dark:hover:text-indigo-400 sm:w-auto sm:text-sm"
          >
            {isPro ? (
              <>
                <Crown className="h-4 w-4" />
                <span>
                  {text(
                    "billingPage.subscriptionCard.viewPlansButton",
                    pageText.subscriptionCard.viewPlansButton
                  )}
                </span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>
                  {text(
                    "billingPage.subscriptionCard.upgradeToProButton",
                    pageText.subscriptionCard.upgradeToProButton
                  )}
                </span>
              </>
            )}
          </Link>
        </div>
      </div>

      
      <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="flex items-center gap-2 border-b border-slate-200/80 pb-4 dark:border-slate-800">
          <Receipt className="h-5 w-5 shrink-0 text-indigo-600 dark:text-indigo-400" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            {text(
              "billingPage.historySection.title",
              pageText.historySection.title
            )}
          </h2>
        </div>

        {payments.length === 0 ? (
          <div className="py-10 text-center">
            <Calendar className="mx-auto h-9 w-9 text-slate-300 dark:text-slate-600" />
            <p className="mt-2 text-sm font-medium text-slate-600 dark:text-slate-300">
              {text(
                "billingPage.historySection.emptyTitle",
                pageText.historySection.emptyTitle
              )}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {text(
                "billingPage.historySection.emptySubtitle",
                pageText.historySection.emptySubtitle
              )}
            </p>
          </div>
        ) : (
          <>

            <div className="mt-4 space-y-3 md:hidden">
              {payments.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-slate-800/40"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold capitalize text-slate-900 dark:text-white">
                      {item.plan_tier} ({getLocalizedCycle(item.billing_cycle)})
                    </span>
                    {renderStatusBadge(item.status)}
                  </div>

                  <div className="mt-2.5 flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>
                      {text(
                        "billingPage.historySection.tableHeaders.date",
                        pageText.historySection.tableHeaders.date
                      )}
                      : {new Date(item.created_at).toLocaleDateString(locale)}
                    </span>
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      ৳{item.amount}
                    </span>
                  </div>

                  <div className="mt-2 border-t border-slate-200/70 pt-2 text-[11px] text-slate-500 dark:border-slate-700/70 dark:text-slate-400">
                    <span>
                      {text(
                        "billingPage.historySection.tableHeaders.transactionId",
                        pageText.historySection.tableHeaders.transactionId
                      )}
                      :{" "}
                    </span>
                    <span className="break-all font-mono text-slate-700 dark:text-slate-300">
                      {item.transaction_id || "—"}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop / Tablet View: Table Layout */}
            <div className="mt-4 hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold uppercase text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <th className="py-3 pr-4">
                      {text(
                        "billingPage.historySection.tableHeaders.date",
                        pageText.historySection.tableHeaders.date
                      )}
                    </th>
                    <th className="py-3 pr-4">
                      {text(
                        "billingPage.historySection.tableHeaders.plan",
                        pageText.historySection.tableHeaders.plan
                      )}
                    </th>
                    <th className="py-3 pr-4">
                      {text(
                        "billingPage.historySection.tableHeaders.transactionId",
                        pageText.historySection.tableHeaders.transactionId
                      )}
                    </th>
                    <th className="py-3 pr-4">
                      {text(
                        "billingPage.historySection.tableHeaders.amount",
                        pageText.historySection.tableHeaders.amount
                      )}
                    </th>
                    <th className="py-3 text-right">
                      {text(
                        "billingPage.historySection.tableHeaders.status",
                        pageText.historySection.tableHeaders.status
                      )}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {payments.map((item) => (
                    <tr key={item.id}>
                      <td className="whitespace-nowrap py-3 pr-4 text-slate-700 dark:text-slate-300">
                        {new Date(item.created_at).toLocaleDateString(locale)}
                      </td>
                      <td className="whitespace-nowrap py-3 pr-4 font-medium capitalize text-slate-900 dark:text-white">
                        {item.plan_tier} ({getLocalizedCycle(item.billing_cycle)})
                      </td>
                      <td className="py-3 pr-4 font-mono text-xs text-slate-500 dark:text-slate-400">
                        {item.transaction_id || "—"}
                      </td>
                      <td className="whitespace-nowrap py-3 pr-4 font-semibold text-slate-900 dark:text-white">
                        ৳{item.amount}
                      </td>
                      <td className="whitespace-nowrap py-3 text-right">
                        {renderStatusBadge(item.status)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}