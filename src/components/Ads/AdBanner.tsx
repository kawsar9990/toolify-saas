"use client";

import React, { useEffect, useRef } from "react";
import type { AdBannerProps } from "@/types/Popup/ad";

export default function AdBanner({
  adKey,
  width,
  height,
  scriptHost = "www.highperformanceformat.com",
  className = "",
}: AdBannerProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.innerHTML = "";

    const configScript = document.createElement("script");
    configScript.type = "text/javascript";
    configScript.text = `
      atOptions = {
        'key': '${adKey}',
        'format': 'iframe',
        'height': ${height},
        'width': ${width},
        'params': {}
      };
    `;

    const invokeScript = document.createElement("script");
    invokeScript.type = "text/javascript";
    invokeScript.src = `https://${scriptHost}/${adKey}/invoke.js`;
    invokeScript.async = true;

    container.appendChild(configScript);
    container.appendChild(invokeScript);

    return () => {
      container.innerHTML = "";
    };
  }, [adKey, width, height, scriptHost]);

  return (
    <div className={`my-6 flex flex-col items-center justify-center ${className}`}>
      <span className="mb-1.5 text-[10px] font-medium tracking-wider text-zinc-400 uppercase dark:text-zinc-500">
        Advertisement
      </span>
      <div
        ref={containerRef}
        style={{ width, height }}
        className="flex items-center justify-center overflow-hidden rounded-xl border border-zinc-200/80 bg-zinc-50/70 dark:border-zinc-800 dark:bg-zinc-900/50"
      />
    </div>
  );
}