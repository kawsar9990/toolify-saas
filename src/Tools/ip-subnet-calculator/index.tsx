"use client";

import {
  ArrowLeft,
  Binary,
  Check,
  Copy,
  Crown,
  Lock,
  Network,
  RotateCcw,
} from "lucide-react";
import { useIpSubnetCalculator } from "./IpSubnetCalculatorLogic";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";

const COMMON_CIDRS = [8, 16, 24, 25, 26, 27, 28, 30];

export default function IpSubnetCalculatorTool({
  backHref = "/category/productivity",
  isPro = false,
  onUpgradeClick,
}: {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}) {
  const {
    mounted,
    ipInput,
    setIpInput,
    cidrBits,
    handleCidrChange,
    subnet,
    showAdvanced,
    handleToggleAdvanced,
    copied,
    isPro: proActive,
    paidModalOpen,
    openUpgradePrompt,
    handleCopySummary,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  } = useIpSubnetCalculator({ backHref, isPro, onUpgradeClick });

  if (!mounted) {
    return <ToolLoader />;
  }

  return (
    <div className="min-h-dvh w-full overflow-x-hidden overflow-y-auto bg-indigo-50/55 dark:bg-[#080b18] flex flex-col items-center justify-center py-6 px-4 sm:py-8 sm:px-6">
      <div className="flex w-full max-w-[540px] flex-col">
        <div className="flex w-full mb-3 items-center justify-between shrink-0">
          <button
            type="button"
            onClick={handleBackClick}
            aria-label="Back"
            className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium bg-white dark:bg-[#11172d] text-slate-800 dark:text-indigo-50 border border-indigo-200/80 dark:border-indigo-500/20 hover:bg-indigo-50/70 dark:hover:bg-[#182140] transition cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>

          {proActive ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-300 bg-amber-500/15 dark:bg-amber-500/20 px-3 py-1.5 rounded-xl border border-amber-500/25">
              <Crown className="h-3.5 w-3.5 text-amber-500" />
              <span>Pro Active</span>
            </span>
          ) : (
            <button
              type="button"
              onClick={goToMembership}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 dark:text-amber-300 bg-amber-500/15 dark:bg-amber-500/20 px-3 py-1.5 rounded-xl border border-amber-500/30 hover:bg-amber-500/25 transition cursor-pointer"
            >
              <Crown className="h-3.5 w-3.5 text-amber-500" />
              <span>Pro Tools</span>
            </button>
          )}
        </div>

        <div
          suppressHydrationWarning
          className="flex w-full flex-col rounded-3xl px-5 pt-5 pb-6 sm:p-6 bg-white dark:bg-[#11172d] text-slate-900 dark:text-indigo-50 border border-indigo-200/75 dark:border-indigo-500/20 shadow-xl"
        >
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-indigo-900/60">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-600 text-white dark:bg-indigo-500 shrink-0">
                <Network className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-bold tracking-tight truncate">
                  IP Subnet Calculator
                </h1>
                <p className="text-xs text-slate-500 dark:text-indigo-200/70 truncate">
                  Calculate IPv4 network, broadcast, mask, and host range
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold border border-slate-200 dark:border-indigo-800/70 bg-slate-50 dark:bg-[#0b1021] text-slate-700 dark:text-indigo-200 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>

          <div className="mt-4 space-y-3">
            <div className="grid grid-cols-3 gap-2.5">
              <div className="col-span-2">
                <label
                  htmlFor="ipv4-address-input"
                  className="block text-xs font-bold text-slate-700 dark:text-indigo-200 mb-1"
                >
                  IPv4 Address
                </label>
                <input
                  id="ipv4-address-input"
                  type="text"
                  value={ipInput}
                  onChange={(e) => setIpInput(e.target.value)}
                  placeholder="192.168.1.10"
                  className="w-full h-10 rounded-xl bg-slate-50 dark:bg-[#0b1021] border border-slate-200 dark:border-indigo-800/80 px-3 text-xs font-mono text-slate-900 dark:text-indigo-50 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                />
              </div>

              <div>
                <label
                  htmlFor="cidr-select-input"
                  className="block text-xs font-bold text-slate-700 dark:text-indigo-200 mb-1"
                >
                  CIDR Prefix
                </label>
                <select
                  id="cidr-select-input"
                  value={cidrBits}
                  onChange={(e) => handleCidrChange(Number(e.target.value))}
                  className="w-full cursor-pointer h-10 rounded-xl bg-slate-50 dark:bg-[#0b1021] border border-slate-200 dark:border-indigo-800/80 px-2.5 text-xs font-mono text-slate-900 dark:text-indigo-50"
                >
                  {Array.from({ length: 33 }, (_, i) => 32 - i).map((bits) => (
                    <option key={bits} value={bits}>
                      /{bits}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {COMMON_CIDRS.map((bits) => {
                const active = cidrBits === bits;
                return (
                  <button
                    key={bits}
                    type="button"
                    onClick={() => handleCidrChange(bits)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-mono font-bold border transition cursor-pointer ${
                      active
                        ? "bg-indigo-600 text-white border-indigo-600 dark:bg-indigo-500 dark:border-indigo-500"
                        : "bg-slate-50 dark:bg-[#0b1021] text-slate-700 dark:text-indigo-200 border-slate-200 dark:border-indigo-800/70"
                    }`}
                  >
                    /{bits}
                  </button>
                );
              })}
            </div>
          </div>

          {!subnet.valid ? (
            <div className="mt-3 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 px-3.5 py-2.5 text-xs font-semibold text-rose-700 dark:text-rose-300">
              {subnet.error}
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              <div className="rounded-2xl bg-slate-50 dark:bg-[#0b1021] border border-slate-200/80 dark:border-indigo-900/70 p-3.5 space-y-2 text-xs font-mono">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500 dark:text-indigo-200/65 font-sans">
                    Network Address
                  </span>
                  <span className="font-bold text-indigo-700 dark:text-indigo-300">
                    {subnet.networkAddress}/{subnet.cidrBits}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500 dark:text-indigo-200/65 font-sans">
                    Subnet Mask
                  </span>
                  <span className="font-bold">{subnet.subnetMask}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500 dark:text-indigo-200/65 font-sans">
                    Broadcast Address
                  </span>
                  <span className="font-bold">{subnet.broadcastAddress}</span>
                </div>
                <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-200/70 dark:border-indigo-900/60">
                  <span className="text-slate-500 dark:text-indigo-200/65 font-sans">
                    Usable Host Range
                  </span>
                  <span className="font-bold text-right">
                    {subnet.firstUsableHost} - {subnet.lastUsableHost}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500 dark:text-indigo-200/65 font-sans">
                    Usable Hosts
                  </span>
                  <span className="font-bold text-emerald-700 dark:text-emerald-300">
                    {subnet.usableHosts.toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="rounded-2xl bg-slate-50 dark:bg-[#0b1021] border border-slate-200/80 dark:border-indigo-900/70 p-3 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <button
                    type="button"
                    onClick={handleToggleAdvanced}
                    className="inline-flex items-center gap-1.5 font-bold text-slate-700 dark:text-indigo-200 hover:text-indigo-600 dark:hover:text-indigo-300 cursor-pointer"
                  >
                    <Binary className="h-3.5 w-3.5" />
                    <span>Wildcard, Class & Binary</span>
                  </button>
                  {!proActive && (
                    <button
                      type="button"
                      onClick={openUpgradePrompt}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                    >
                      <Lock className="h-3 w-3" />
                      <span>Pro</span>
                    </button>
                  )}
                </div>

                {showAdvanced && (
                  <div className="pt-2 border-t border-slate-200/70 dark:border-indigo-900/60 space-y-1.5 text-[11px] font-mono">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 dark:text-indigo-200/65 font-sans">
                        Wildcard Mask
                      </span>
                      <span className="font-bold">{subnet.wildcardMask}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 dark:text-indigo-200/65 font-sans">
                        IP Class
                      </span>
                      <span className="font-bold">{subnet.ipClass}</span>
                    </div>
                    <div className="pt-1">
                      <span className="text-slate-500 dark:text-indigo-200/65 font-sans block">
                        IP Binary
                      </span>
                      <span className="break-all text-indigo-700 dark:text-indigo-300">
                        {subnet.ipBinary}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-indigo-200/65 font-sans block">
                        Mask Binary
                      </span>
                      <span className="break-all">{subnet.maskBinary}</span>
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => void handleCopySummary()}
                className="w-full h-11 rounded-2xl bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Copied Subnet Details</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    <span>Copy Subnet Details</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>

      {paidModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-[380px] rounded-3xl bg-white dark:bg-[#11172d] border border-indigo-200 dark:border-indigo-700/60 p-6 shadow-2xl text-slate-900 dark:text-indigo-50">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500 mb-3">
              <Crown className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-bold">Upgrade to Toolify Pro</h2>
            <p className="text-xs text-slate-600 dark:text-indigo-200/75 mt-1.5 leading-relaxed">
              Unlock wildcard mask, IP class detection, and dotted binary
              breakdown with Toolify Pro.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={closePaidModal}
                className="flex-1 h-10 rounded-xl text-xs font-semibold border border-slate-200 dark:border-indigo-800 text-slate-700 dark:text-indigo-200 hover:bg-slate-50 dark:hover:bg-[#182140] cursor-pointer"
              >
                Maybe Later
              </button>
              <button
                type="button"
                onClick={goToMembership}
                className="flex-1 h-10 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 text-white cursor-pointer"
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