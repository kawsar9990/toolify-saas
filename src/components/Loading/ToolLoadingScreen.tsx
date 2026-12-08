
"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

const subscribe = () => () => {};

interface ToolLoaderProps {
  label?: string;
  size?: "sm" | "md";
  fullScreen?: boolean;
  lockScroll?: boolean;
}

export default function ToolLoader({
  label,
  size = "md",
  fullScreen = true,
  lockScroll = true,
}: ToolLoaderProps) {
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );

  const dimension = size === "sm" ? 64 : 80;

  useLayoutEffect(() => {
    if (!fullScreen || !lockScroll) return;

    const html = document.documentElement;
    const body = document.body;

    const previous = {
      htmlOverflow: html.style.overflow,
      bodyOverflow: body.style.overflow,
      htmlOverscroll: html.style.overscrollBehavior,
      bodyOverscroll: body.style.overscrollBehavior,
      bodyTouchAction: body.style.touchAction,
    };

    html.style.overflow = "hidden";
    body.style.overflow = "hidden";

    html.style.overscrollBehavior = "none";
    body.style.overscrollBehavior = "none";

    body.style.touchAction = "none";

    const preventScroll = (event: Event) => {
      event.preventDefault();
    };

    window.addEventListener("wheel", preventScroll, {
      passive: false,
    });

    window.addEventListener("touchmove", preventScroll, {
      passive: false,
    });

    return () => {
      html.style.overflow = previous.htmlOverflow;
      body.style.overflow = previous.bodyOverflow;

      html.style.overscrollBehavior = previous.htmlOverscroll;
      body.style.overscrollBehavior = previous.bodyOverscroll;

      body.style.touchAction = previous.bodyTouchAction;

      window.removeEventListener("wheel", preventScroll);
      window.removeEventListener("touchmove", preventScroll);
    };
  }, [fullScreen, lockScroll]);


  const loaderGraphic = (
    <div className="flex flex-col items-center justify-center gap-3">
      <div
        style={{ width: dimension, height: dimension }}
        className="relative flex items-center justify-center"
        role="status"
        aria-label={label ?? "Loading"}
      >
        <svg
          viewBox="0 0 120 120"
          className="h-full w-full overflow-visible"
          fill="none"
        >
          <g
            className="origin-center animate-[spin_2.1s_linear_infinite]"
            style={{ transformBox: "fill-box" }}
          >
            <circle
              cx="60"
              cy="60"
              r="45"
              stroke="url(#toolify-slim-outer)"
              strokeWidth="4.2"
              strokeLinecap="round"
              strokeDasharray="195 88"
            />
          </g>

          <g
            className="origin-center animate-[spin_1.45s_linear_infinite_reverse]"
            style={{ transformBox: "fill-box" }}
          >
            <circle
              cx="60"
              cy="60"
              r="31"
              stroke="url(#toolify-slim-middle)"
              strokeWidth="3.8"
              strokeLinecap="round"
              strokeDasharray="125 70"
            />
          </g>

          <g
            className="origin-center animate-[spin_1s_linear_infinite]"
            style={{ transformBox: "fill-box" }}
          >
            <circle
              cx="60"
              cy="60"
              r="17"
              stroke="url(#toolify-slim-inner)"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeDasharray="62 45"
            />
          </g>

          <defs>
            <linearGradient
              id="toolify-slim-outer"
              x1="14"
              y1="14"
              x2="106"
              y2="106"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#7c3aed" />
              <stop offset="100%" stopColor="#a855f7" />
            </linearGradient>

            <linearGradient
              id="toolify-slim-middle"
              x1="28"
              y1="28"
              x2="92"
              y2="92"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#059669" />
              <stop offset="100%" stopColor="#14b8a6" />
            </linearGradient>

            <linearGradient
              id="toolify-slim-inner"
              x1="42"
              y1="42"
              x2="78"
              y2="78"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#0284c7" />
              <stop offset="100%" stopColor="#38bdf8" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {label && (
        <p className="text-xs font-medium tracking-wide text-slate-600 dark:text-slate-300">
          {label}
        </p>
      )}
    </div>
  );


  if (!fullScreen) {
    return loaderGraphic;
  }

  const fixedScreen = (
    
<div
  className="fixed inset-0 z-[2147483647] flex h-[100dvh] w-full items-center justify-center overflow-hidden overscroll-none bg-gradient-to-br from-slate-50 via-white to-slate-100 p-6 select-none dark:from-[#0f172a] dark:via-[#111827] dark:to-[#1e293b]"
  role="alert"
  aria-live="assertive"
  aria-label={label ?? "Loading"}
>
  {loaderGraphic}
</div>

  );


  if (mounted && typeof document !== "undefined") {
    return createPortal(fixedScreen, document.body);
  }

  return fixedScreen;
}
