"use client";

import React from "react";
import {
  ArrowLeft,
  Check,
  Copy,
  Cpu,
  Crown,
  HardDrive,
  Laptop,
  Lock,
  MemoryStick,
  MonitorCog,
  RefreshCw,
  Thermometer,
} from "lucide-react";
import {
  useDeviceInfo,
  type DeviceInfoSectionKey,
  type SectionRowItem,
} from "./DeviceInfoLogic";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";

export default function DeviceInfoTool({
  backHref = "/categories/device-tools",
  isPro = false,
  onUpgradeClick,
}: {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}) {
  const {
    mounted,
    activeTab,
    setActiveTab,
    report,
    loading,
    copied,
    isPro: proActive,
    paidModalOpen,
    openUpgradePrompt,
    refreshReport,
    handleCopyReport,
    handleBackClick,
    goToMembership,
    closePaidModal,
  } = useDeviceInfo({ backHref, isPro, onUpgradeClick });

  if (!mounted) {
    return <ToolLoader />;
  }

  const tabs: { key: "all" | DeviceInfoSectionKey; label: string }[] = [
    { key: "all", label: "All" },
    { key: "device", label: "Device" },
    { key: "ram", label: "RAM" },
    { key: "storage", label: "Storage" },
    { key: "cpu", label: "CPU" },
    { key: "temperature", label: "Temp" },
    { key: "os", label: "OS" },
  ];

  const renderSectionCard = (
    key: DeviceInfoSectionKey,
    title: string,
    icon: React.ReactNode,
    rows: SectionRowItem[]
  ) => {
    if (activeTab !== "all" && activeTab !== key) return null;

    return (
      <div
        key={key}
        className="rounded-2xl bg-slate-50 dark:bg-[#070b18] border border-slate-200/80 dark:border-indigo-900/70 overflow-hidden"
      >
        <div className="px-3.5 py-2.5 bg-indigo-50/75 dark:bg-indigo-950/45 border-b border-slate-200/70 dark:border-indigo-900/60 flex items-center gap-2">
          <span className="text-indigo-700 dark:text-indigo-300">{icon}</span>
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-indigo-950 dark:text-indigo-100">
            {title}
          </h2>
        </div>

        <div className="divide-y divide-slate-200/70 dark:divide-indigo-900/50 text-xs">
          {rows.map((row) => {
            const locked = Boolean(row.proOnly && !proActive);
            return (
              <div
                key={row.label}
                className="px-3.5 py-2.5 flex items-center justify-between gap-3"
              >
                <span className="font-semibold text-slate-600 dark:text-indigo-200/80">
                  {row.label}
                </span>

                {locked ? (
                  <button
                    type="button"
                    onClick={openUpgradePrompt}
                    className="inline-flex items-center gap-1 font-bold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer shrink-0"
                  >
                    <Lock className="h-3 w-3" />
                    <span>Unlock in Pro</span>
                  </button>
                ) : (
                  <span className="font-mono font-bold text-right text-slate-900 dark:text-indigo-50 break-all">
                    {row.value}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-dvh w-full overflow-x-hidden overflow-y-auto bg-indigo-50/55 dark:bg-[#080c1a] flex flex-col items-center justify-center py-6 px-4 sm:py-8 sm:px-6">
      <div className="flex w-full max-w-[540px] flex-col">
  
        <div className="flex w-full mb-3 items-center justify-between shrink-0">
          <button
            type="button"
            onClick={handleBackClick}
            aria-label="Back"
            className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium bg-white dark:bg-[#0f162d] text-slate-800 dark:text-indigo-50 border border-indigo-200/80 dark:border-indigo-500/20 hover:bg-indigo-50/70 dark:hover:bg-[#172142] transition cursor-pointer"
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
          className="flex w-full flex-col rounded-3xl px-5 pt-5 pb-6 sm:p-6 bg-white dark:bg-[#0f162d] text-slate-900 dark:text-indigo-50 border border-indigo-200/75 dark:border-indigo-500/20 shadow-xl"
        >

          <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-indigo-900/60">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-600 text-white dark:bg-indigo-500 shrink-0">
                <Cpu className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-bold tracking-tight truncate">
                  Device Info
                </h1>
                <p className="text-xs text-slate-500 dark:text-indigo-200/70 truncate">
                  Device, RAM, storage, CPU, temperature & OS overview
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => void refreshReport()}
              disabled={loading}
              className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold border border-slate-200 dark:border-indigo-800/70 bg-slate-50 dark:bg-[#070b18] text-slate-700 dark:text-indigo-200 hover:bg-indigo-50/70 transition cursor-pointer shrink-0 disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              />
              <span>Refresh</span>
            </button>
          </div>

        
          <div className="mt-4 flex flex-wrap gap-1.5 bg-slate-100 dark:bg-[#070b18] p-1.5 rounded-xl border border-slate-200/80 dark:border-indigo-900/70">
            {tabs.map((t) => {
              const isSelected = activeTab === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setActiveTab(t.key)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                    isSelected
                      ? "bg-indigo-600 text-white dark:bg-indigo-500"
                      : "text-slate-700 dark:text-indigo-200/80 hover:text-slate-900"
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

      
          {report && (
            <div className="mt-4 space-y-3">
              {renderSectionCard(
                "device",
                "Device Information",
                <Laptop className="h-3.5 w-3.5" />,
                report.device
              )}
              {renderSectionCard(
                "ram",
                "RAM Information",
                <MemoryStick className="h-3.5 w-3.5" />,
                report.ram
              )}
              {renderSectionCard(
                "storage",
                "Storage Information",
                <HardDrive className="h-3.5 w-3.5" />,
                report.storage
              )}
              {renderSectionCard(
                "cpu",
                "CPU Information",
                <Cpu className="h-3.5 w-3.5" />,
                report.cpu
              )}
              {renderSectionCard(
                "temperature",
                "Device Temperature",
                <Thermometer className="h-3.5 w-3.5" />,
                report.temperature
              )}
              {renderSectionCard(
                "os",
                "Operating System Info",
                <MonitorCog className="h-3.5 w-3.5" />,
                report.os
              )}

     
              <div className="pt-1 flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-indigo-200/65">
                <span>Updated: {report.lastUpdated}</span>
                <span>Browser sandbox rules apply</span>
              </div>

              <button
                type="button"
                onClick={() => void handleCopyReport()}
                className="w-full h-10 rounded-xl text-xs font-bold border border-indigo-300 dark:border-indigo-700/70 bg-indigo-50 dark:bg-[#070b18] text-indigo-950 dark:text-indigo-200 hover:bg-indigo-100 dark:hover:bg-[#172142] inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Copied Full Report</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Full Report</span>
                    {!proActive && <Lock className="h-3 w-3 text-amber-500" />}
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>


      {paidModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-[380px] rounded-3xl bg-white dark:bg-[#0f162d] border border-indigo-200 dark:border-indigo-700/60 p-6 shadow-2xl text-slate-900 dark:text-indigo-50">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500 mb-3">
              <Crown className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-bold">Upgrade to Toolify Pro</h2>
            <p className="text-xs text-slate-600 dark:text-indigo-200/75 mt-1.5 leading-relaxed">
              Unlock RAM, Storage & Temperature telemetry details plus full
              device report copy with Toolify Pro.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={closePaidModal}
                className="flex-1 h-10 rounded-xl text-xs font-semibold border border-slate-200 dark:border-indigo-800 text-slate-700 dark:text-indigo-200 hover:bg-slate-50 dark:hover:bg-[#172142] cursor-pointer"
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