"use client";

import React, { useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { notify } from "@/lib/notify";
import { loginUserAction } from "@/app/actions/login";
import { useAuth } from "@/context/AuthContext";

export const TURNSTILE_SITE_KEY =
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "";

const REMEMBER_EMAIL_KEY = "toolify_remember_email";


function getSafeNextPath(): string {
  if (typeof window === "undefined") return "/";
  const params = new URLSearchParams(window.location.search);
  const rawNext = params.get("next")?.trim();
  if (!rawNext) return "/";
  if (rawNext.startsWith("/") && !rawNext.startsWith("//")) {
    return rawNext;
  }
  return "/";
}



export function useLogin() {
  const router = useRouter();
  const { refreshAuth } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showEmail, setShowEmail] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileError, setTurnstileError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      try {
        const savedEmail = window.localStorage.getItem(REMEMBER_EMAIL_KEY);
        if (savedEmail) {
          setEmail(savedEmail);
          setRememberMe(true);
        }
      } catch {
      }
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, []);

  const getMaskedEmail = useCallback((val: string) => {
    if (!val) return "";
    const [name, domain] = val.split("@");
    if (!domain) return "•".repeat(val.length);
    const visible = name.slice(0, 2);
    return `${visible}${"•".repeat(Math.max(name.length - 2, 3))}@${domain}`;
  }, []);

  const handleTurnstileSuccess = useCallback((token: string) => {
    setTurnstileToken(token);
    setTurnstileError("");
  }, []);

  const handleTurnstileExpire = useCallback(() => {
    setTurnstileToken("");
    setTurnstileError("Security check expired. Please verify again.");
  }, []);

  const handleTurnstileError = useCallback(() => {
    setTurnstileToken("");
    setTurnstileError("Failed to load security check. Please try again.");
  }, []);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!email.trim() || !password.trim()) {
      notify.warning("Please enter both email and password.");
      return;
    }

    if (TURNSTILE_SITE_KEY && !turnstileToken) {
      setTurnstileError("Please complete the Cloudflare security check.");
      notify.warning("Please complete the Cloudflare check first.");
      return;
    }

    setTurnstileError("");
    setIsSubmitting(true);

    try {
      const res = await loginUserAction({
        email,
        password,
        rememberMe,
        turnstileToken,
      });

        if (!res.ok) {
        setIsSubmitting(false);
        if ((res.ipBlocked || res.accountBlocked) && res.blockReason) {
          window.dispatchEvent(
            new CustomEvent("auth:blocked", {
              detail: {
                target: res.ipBlocked ? "device" : "account",
                mode: res.blockReason,
              },
            })
          );
          return;
        }

        notify.warning(res.error || "Login failed. Please try again.");
        return;
      }

      try {
        if (rememberMe) {
          window.localStorage.setItem(
            REMEMBER_EMAIL_KEY,
            email.trim().toLowerCase()
          );
        } else {
          window.localStorage.removeItem(REMEMBER_EMAIL_KEY);
        }
      } catch {
      }
      
      await refreshAuth();
      notify.success("Logged in successfully!");
      const targetPath = getSafeNextPath();
      router.replace(targetPath);
      router.refresh();
    } catch {
      notify.warning("Network error occurred. Please try again.");
      setIsSubmitting(false);
    }
  };

  const handleGoogleLogin = useCallback(() => {
    const targetPath = getSafeNextPath();
    if (targetPath !== "/") {
      window.location.href = `/api/auth/google?next=${encodeURIComponent(targetPath)}`;
    } else {
      window.location.href = "/api/auth/google";
    }
  }, []);

  return {
    email,
    setEmail,
    password,
    setPassword,
    rememberMe,
    setRememberMe,
    showEmail,
    setShowEmail,
    showPassword,
    setShowPassword,
    turnstileToken,
    turnstileError,
    isSubmitting,
    getMaskedEmail,
    handleTurnstileSuccess,
    handleTurnstileExpire,
    handleTurnstileError,
    handleLoginSubmit,
    handleGoogleLogin,
  };
}