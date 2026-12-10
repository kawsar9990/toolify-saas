'use client';

import React, { useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Check, Copy, ShieldCheck, Loader2, Lock, Clock, Crown } from 'lucide-react';
import { useAppTranslation } from '@/hook/useAppTranslation';
import { FALLBACK_MANUAL_CHECKOUT } from '@/data/Membership/manualCheckout.fallback';

const NS = 'manualCheckout';

const PAYMENT_METHODS = {
  bkash: {
    label: 'bKash',
    number: '+8801602084187',
    active: 'border-pink-600 bg-pink-50 text-pink-700 dark:bg-pink-950/30 dark:text-pink-300',
    dot: 'bg-pink-600',
    panel: 'from-pink-600 to-rose-600',
  },
  nagad: {
    label: 'Nagad',
    number: '+8801611236444',
    active: 'border-orange-600 bg-orange-50 text-orange-700 dark:bg-orange-950/30 dark:text-orange-300',
    dot: 'bg-orange-600',
    panel: 'from-orange-600 to-amber-600',
  },
} as const;

const PLAN_PRICES = {
  monthly: 299, 
  yearly: 2699, 
};

const YEARLY_FULL_PRICE = PLAN_PRICES.monthly * 12;
const YEARLY_DISCOUNT = Math.round((1 - PLAN_PRICES.yearly / YEARLY_FULL_PRICE) * 100);

type Cycle = keyof typeof PLAN_PRICES;
type Method = keyof typeof PAYMENT_METHODS;

const formatBDT = (value: number) => `৳${value.toLocaleString('en-US')}`;

const inputClass =
  'w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-base text-zinc-900 placeholder:text-zinc-400 transition focus:border-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-600/15 dark:border-[#3A4570] dark:bg-[#171D34] dark:text-zinc-100';

function StepTitle({ step, title }: { step: number; title: string }) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-semibold text-white">
        {step}
      </span>
      <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">{title}</h2>
    </div>
  );
}

function CheckoutForm() {
  const { text } = useAppTranslation(NS);
  const pageText = FALLBACK_MANUAL_CHECKOUT.manualCheckoutPage;

  const searchParams = useSearchParams();
  const router = useRouter();

  const cycleParam: Cycle = searchParams.get('cycle') === 'yearly' ? 'yearly' : 'monthly';
  const [billingCycle, setBillingCycle] = useState<Cycle>(cycleParam);
  const [method, setMethod] = useState<Method>('bkash');
  const [senderNumber, setSenderNumber] = useState('');
  const [transactionId, setTransactionId] = useState('');
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const amount = PLAN_PRICES[billingCycle];
  const selected = PAYMENT_METHODS[method];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(selected.number);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError(
        text(
          'manualCheckoutPage.form.copyFailedError',
          pageText.form.copyFailedError
        )
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/payments/manual-submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          method,
          senderNumber,
          transactionId: transactionId.trim(),
          billingCycle,
          amount,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(
          data.message ||
            text(
              'manualCheckoutPage.form.submitFailedDefaultError',
              pageText.form.submitFailedDefaultError
            )
        );
      }

      setSuccess(true);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : text(
              'manualCheckoutPage.form.submitFailedDefaultError',
              pageText.form.submitFailedDefaultError
            )
      );
    } finally {
      setLoading(false);
    }
  };

  const monthlyLabel = text(
    'manualCheckoutPage.form.cycleMonthly',
    pageText.form.cycleMonthly
  );
  const yearlyLabel = text(
    'manualCheckoutPage.form.cycleYearly',
    pageText.form.cycleYearly
  );
  const currentCycleShortLabel =
    billingCycle === 'monthly' ? monthlyLabel : yearlyLabel;

  if (success) {
    const details = [
      [
        text('manualCheckoutPage.success.planLabel', pageText.success.planLabel),
        billingCycle === 'monthly'
          ? text(
              'manualCheckoutPage.success.planMonthly',
              pageText.success.planMonthly
            )
          : text(
              'manualCheckoutPage.success.planYearly',
              pageText.success.planYearly
            ),
      ],
      [
        text(
          'manualCheckoutPage.success.paymentMethodLabel',
          pageText.success.paymentMethodLabel
        ),
        selected.label,
      ],
      [
        text(
          'manualCheckoutPage.success.senderNumberLabel',
          pageText.success.senderNumberLabel
        ),
        senderNumber,
      ],
      [
        text(
          'manualCheckoutPage.success.transactionIdLabel',
          pageText.success.transactionIdLabel
        ),
        transactionId.trim(),
      ],
    ];

    const stepStates: Array<'done' | 'current' | 'next'> = [
      'done',
      'current',
      'next',
    ];
    const steps = pageText.success.steps.map((fallbackStep, idx) => ({
      title: text(
        `manualCheckoutPage.success.steps.${idx}.title`,
        fallbackStep.title
      ),
      text: text(
        `manualCheckoutPage.success.steps.${idx}.text`,
        fallbackStep.text
      ),
      state: stepStates[idx] ?? 'next',
    }));

    
    return (
      <div className="mx-auto w-full max-w-4xl overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-xl shadow-zinc-200/60 md:grid md:grid-cols-2 dark:border-[#2E385C] dark:bg-[#1F2744] dark:shadow-none">
        <div className="bg-zinc-900 p-6 text-white sm:p-8 dark:bg-[#12172B]">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-green-500 ring-8 ring-green-500/20">
            <Check className="h-7 w-7" strokeWidth={3} />
          </div>
          <h1 className="mt-6 text-2xl font-bold tracking-tight sm:text-3xl">
            {text(
              'manualCheckoutPage.success.thankYouTitle',
              pageText.success.thankYouTitle
            )}
          </h1>
          <p className="mt-2 text-sm leading-6 text-zinc-400">
            {text(
              'manualCheckoutPage.success.submittedSubtitle',
              pageText.success.submittedSubtitle
            )}
          </p>

          <div className="mt-8 border-t border-dashed border-white/20 pt-6">
            <p className="text-sm text-zinc-400">
              {text(
                'manualCheckoutPage.success.amountLabel',
                pageText.success.amountLabel
              )}
            </p>
            <p className="mt-1 text-4xl font-bold">{formatBDT(amount)}</p>
            <dl className="mt-6 space-y-3 text-sm">
              {details.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4">
                  <dt className="shrink-0 text-zinc-400">{label}</dt>
                  <dd className="min-w-0 break-all text-right font-medium">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-8 p-6 sm:p-8">
          <div>
            <h2 className="mb-6 text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              {text(
                'manualCheckoutPage.success.whatHappensNextTitle',
                pageText.success.whatHappensNextTitle
              )}
            </h2>
            <ol>
              {steps.map((item, index) => (
                <li key={item.title} className="relative flex gap-4 pb-7 last:pb-0">
                  {index < steps.length - 1 && (
                    <span className="absolute left-[15px] top-8 h-[calc(100%-2rem)] w-0.5 bg-zinc-200 dark:bg-[#2E385C]" />
                  )}
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                      item.state === 'done'
                        ? 'bg-green-600 text-white'
                        : item.state === 'current'
                          ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300'
                          : 'bg-zinc-100 text-zinc-400 dark:bg-[#2E385C]'
                    }`}
                  >
                    {item.state === 'done' && <Check className="h-4 w-4" />}
                    {item.state === 'current' && <Clock className="h-4 w-4" />}
                    {item.state === 'next' && <Crown className="h-4 w-4" />}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{item.title}</p>
                    <p className="mt-0.5 text-sm text-zinc-500 dark:text-slate-400">{item.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
            {text(
              'manualCheckoutPage.success.verificationNotice',
              pageText.success.verificationNotice
            )}
          </p>
          <button
            type="button"
            onClick={() => router.push('/profile')}
            className="w-full cursor-pointer rounded-xl bg-blue-600 px-4 py-3.5 font-semibold text-white transition hover:bg-blue-700"
          >
            {text(
              'manualCheckoutPage.success.backToProfileButton',
              pageText.success.backToProfileButton
            )}
          </button>
        </div>
      </div>
    );
  }

  const discountBadgeText = text(
    'manualCheckoutPage.form.discountBadgeTemplate',
    pageText.form.discountBadgeTemplate
  ).replace('{{percent}}', String(YEARLY_DISCOUNT));

  const sendMoneySubtitle = text(
    'manualCheckoutPage.form.sendMoneySubtitleTemplate',
    pageText.form.sendMoneySubtitleTemplate
  ).replace('{{method}}', selected.label);

  const confirmPaymentButtonText = text(
    'manualCheckoutPage.form.confirmPaymentButtonTemplate',
    pageText.form.confirmPaymentButtonTemplate
  ).replace('{{amount}}', formatBDT(amount));

  return (
    <div className="mx-auto w-full max-w-5xl">
      <header className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-100">
          {text(
            'manualCheckoutPage.form.headerTitle',
            pageText.form.headerTitle
          )}
        </h1>
        <p className="mt-2 text-sm text-zinc-500 dark:text-slate-400 sm:text-base">
          {text(
            'manualCheckoutPage.form.headerSubtitle',
            pageText.form.headerSubtitle
          )}
        </p>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-5">
       
        <div className="min-w-0 space-y-6 lg:col-span-3">
          <section className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6 dark:border-[#2E385C] dark:bg-[#1F2744]">
            <StepTitle
              step={1}
              title={text(
                'manualCheckoutPage.form.step1Title',
                pageText.form.step1Title
              )}
            />
            <div className="grid grid-cols-2 gap-3">
              {(['monthly', 'yearly'] as const).map((cycle) => {
                const isActive = billingCycle === cycle;
                return (
                  <button
                    key={cycle}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setBillingCycle(cycle)}
                    className={`relative cursor-pointer rounded-2xl border-2 p-4 text-left transition ${
                      isActive
                        ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/30'
                        : 'border-zinc-200 hover:border-zinc-300 dark:border-[#2E385C] dark:hover:border-[#4A5688]'
                    }`}
                  >
                    {cycle === 'yearly' && YEARLY_DISCOUNT > 0 && (
                      <span className="absolute -top-2.5 right-3 rounded-full bg-green-600 px-2 py-0.5 text-[11px] font-semibold text-white">
                        {discountBadgeText}
                      </span>
                    )}
                    <div className="text-sm font-medium text-zinc-500 dark:text-slate-400">
                      {cycle === 'monthly' ? monthlyLabel : yearlyLabel}
                    </div>
                    <div className="mt-1 text-2xl font-bold text-zinc-900 dark:text-zinc-100">
                      {formatBDT(PLAN_PRICES[cycle])}
                    </div>
                    <div className="text-xs text-zinc-500 dark:text-slate-400">
                      {cycle === 'monthly' ? (
                        text(
                          'manualCheckoutPage.form.perMonthText',
                          pageText.form.perMonthText
                        )
                      ) : (
                        <>
                          <s className="mr-1.5">{formatBDT(YEARLY_FULL_PRICE)}</s>
                          {text(
                            'manualCheckoutPage.form.perYearText',
                            pageText.form.perYearText
                          )}
                        </>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6 dark:border-[#2E385C] dark:bg-[#1F2744]">
            <StepTitle
              step={2}
              title={text(
                'manualCheckoutPage.form.step2Title',
                pageText.form.step2Title
              )}
            />
            <div className="mb-4 grid grid-cols-2 gap-3">
              {(Object.keys(PAYMENT_METHODS) as Method[]).map((key) => {
                const item = PAYMENT_METHODS[key];
                const isActive = method === key;
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => {
                      setMethod(key);
                      setCopied(false);
                    }}
                    className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 py-3 font-semibold transition ${
                      isActive
                        ? item.active
                        : 'border-zinc-200 text-zinc-600 hover:border-zinc-300 dark:border-[#2E385C] dark:text-zinc-300 dark:hover:border-[#4A5688]'
                    }`}
                  >
                    <span className={`h-2.5 w-2.5 rounded-full ${item.dot}`} />
                    {item.label}
                  </button>
                );
              })}
            </div>

            <div className={`rounded-2xl bg-gradient-to-br p-5 text-white ${selected.panel}`}>
              <p className="text-xs font-medium uppercase tracking-wide text-white/80">
                {sendMoneySubtitle}
              </p>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                <p className="font-mono text-2xl font-bold tracking-wider">{selected.number}</p>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-sm font-semibold text-zinc-900 transition hover:bg-zinc-100"
                >
                  {copied ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
                  {copied
                    ? text(
                        'manualCheckoutPage.form.copiedButton',
                        pageText.form.copiedButton
                      )
                    : text(
                        'manualCheckoutPage.form.copyButton',
                        pageText.form.copyButton
                      )}
                </button>
              </div>
              <p className="mt-3 border-t border-white/25 pt-3 text-sm">
                {text(
                  'manualCheckoutPage.form.amountToSendLabel',
                  pageText.form.amountToSendLabel
                )}{' '}
                <strong className="text-base">{formatBDT(amount)}</strong>
              </p>
            </div>
          </section>

          <section className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6 dark:border-[#2E385C] dark:bg-[#1F2744]">
            <StepTitle
              step={3}
              title={text(
                'manualCheckoutPage.form.step3Title',
                pageText.form.step3Title
              )}
            />
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="sender" className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  {text(
                    'manualCheckoutPage.form.senderInputLabel',
                    pageText.form.senderInputLabel
                  )}
                </label>
                <input
                  id="sender"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  required
                  maxLength={11}
                  pattern="01[3-9][0-9]{8}"
                  title={text(
                    'manualCheckoutPage.form.senderInputTitle',
                    pageText.form.senderInputTitle
                  )}
                  placeholder={text(
                    'manualCheckoutPage.form.senderInputPlaceholder',
                    pageText.form.senderInputPlaceholder
                  )}
                  value={senderNumber}
                  onChange={(e) => setSenderNumber(e.target.value.replace(/\D/g, ''))}
                  className={inputClass}
                />
                <p className="mt-1.5 text-xs text-zinc-500 dark:text-slate-400">
                  {text(
                    'manualCheckoutPage.form.senderInputHint',
                    pageText.form.senderInputHint
                  )}
                </p>
              </div>

              <div>
                <label htmlFor="trxid" className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  {text(
                    'manualCheckoutPage.form.trxIdInputLabel',
                    pageText.form.trxIdInputLabel
                  )}
                </label>
                <input
                  id="trxid"
                  type="text"
                  required
                  autoComplete="off"
                  placeholder={text(
                    'manualCheckoutPage.form.trxIdInputPlaceholder',
                    pageText.form.trxIdInputPlaceholder
                  )}
                  value={transactionId}
                  onChange={(e) => setTransactionId(e.target.value.toUpperCase())}
                  className={`${inputClass} font-mono`}
                />
                <p className="mt-1.5 text-xs text-zinc-500 dark:text-slate-400">
                  {text(
                    'manualCheckoutPage.form.trxIdInputHint',
                    pageText.form.trxIdInputHint
                  )}
                </p>
              </div>

              {error && (
                <div role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-600 dark:bg-red-950/30">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3.5 font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <ShieldCheck className="h-5 w-5" />}
                {loading
                  ? text(
                      'manualCheckoutPage.form.submittingButton',
                      pageText.form.submittingButton
                    )
                  : confirmPaymentButtonText}
              </button>

              <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm leading-6 text-blue-900 dark:border-blue-900 dark:bg-blue-950/30 dark:text-blue-200">
                <p className="font-semibold">
                  {text(
                    'manualCheckoutPage.form.afterConfirmTitle',
                    pageText.form.afterConfirmTitle
                  )}
                </p>
                <p className="mt-1">
                  {text(
                    'manualCheckoutPage.form.afterConfirmDescription',
                    pageText.form.afterConfirmDescription
                  )}
                </p>
              </div>
            </form>
          </section>
        </div>

       
        <aside className="lg:sticky lg:top-6 lg:col-span-2">
          <div className="rounded-3xl bg-zinc-900 p-6 text-white shadow-xl dark:border dark:border-[#2E385C] dark:bg-[#12172B]">
            <div className="flex items-center gap-2 text-sm font-semibold text-blue-300">
              <Crown className="h-4 w-4" />{' '}
              {text(
                'manualCheckoutPage.summary.badgeTitle',
                pageText.summary.badgeTitle
              )}
            </div>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-4xl font-bold">{formatBDT(amount)}</span>
              <span className="text-sm text-zinc-400">
                {billingCycle === 'monthly'
                  ? text(
                      'manualCheckoutPage.summary.perMonthSuffix',
                      pageText.summary.perMonthSuffix
                    )
                  : text(
                      'manualCheckoutPage.summary.perYearSuffix',
                      pageText.summary.perYearSuffix
                    )}
              </span>
            </div>

            <dl className="mt-6 space-y-3 border-t border-white/10 pt-5 text-sm">
              <div className="flex justify-between">
                <dt className="text-zinc-400">
                  {text(
                    'manualCheckoutPage.summary.planRowLabel',
                    pageText.summary.planRowLabel
                  )}
                </dt>
                <dd className="font-medium">{currentCycleShortLabel}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-zinc-400">
                  {text(
                    'manualCheckoutPage.summary.paymentMethodRowLabel',
                    pageText.summary.paymentMethodRowLabel
                  )}
                </dt>
                <dd className="font-medium">{selected.label}</dd>
              </div>
              <div className="flex justify-between border-t border-white/10 pt-3 text-base">
                <dt className="font-semibold">
                  {text(
                    'manualCheckoutPage.summary.totalRowLabel',
                    pageText.summary.totalRowLabel
                  )}
                </dt>
                <dd className="font-bold">{formatBDT(amount)}</dd>
              </div>
            </dl>

            <ul className="mt-6 space-y-3 border-t border-white/10 pt-5 text-sm text-zinc-300">
              <li className="flex gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-blue-300" />
                {text(
                  'manualCheckoutPage.summary.noteVerification',
                  pageText.summary.noteVerification
                )}
              </li>
              <li className="flex gap-2.5">
                <Lock className="mt-0.5 h-4 w-4 shrink-0 text-blue-300" />
                {text(
                  'manualCheckoutPage.summary.noteSecurity',
                  pageText.summary.noteSecurity
                )}
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}

function CheckoutFallback() {
  const { text } = useAppTranslation(NS);
  return (
    <div className="py-20 text-center text-zinc-500 dark:text-slate-400">
      {text(
        'manualCheckoutPage.suspenseLoading',
        FALLBACK_MANUAL_CHECKOUT.manualCheckoutPage.suspenseLoading
      )}
    </div>
  );
}

export default function ManualCheckoutPage() {
  return (
    <main className="min-h-screen w-full bg-zinc-50 px-4 py-8 sm:px-6 sm:py-12 dark:bg-[#171D34]">
      <Suspense fallback={<CheckoutFallback />}>
        <CheckoutForm />
      </Suspense>
    </main>
  );
}