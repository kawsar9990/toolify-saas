"use client";

import React, {
  useCallback,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { useSearchParams } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { useSwal } from "@/context/SwalContext";
import { createForgotAlertMiddleware } from "@/utils/sweetalert/forgot-alert";
import type { AuthBlockState } from "@/types/auth/auth-blocked.types";
import { useAppTranslation } from "@/hook/useAppTranslation";
import { FALLBACK_FORGOT_CAPTCHA } from "@/data/auth/forgotCaptcha.fallback";
import ForgotEmailStep from "./ForgotStepOne";
import ForgotOtpStep from "./ForgotOtp";
import ForgotPasswordResetStep, {
  validateNewPassword,
} from "./ForgotPasswordResetStep";
import {
  ProfileForgotProvider,
  useProfileForgot,
  type ForgotRedirectMode,
} from "@/context/ProfileForgotContext";
import { createBrowserClient } from "@supabase/ssr";
import { logoutUser } from "@/app/actions/auth";
import ForgotPasswordSkeleton from "@/components/skeleton/ProfileForgotSkeleton";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";
import {
  sendForgotOtpAction,
  verifyForgotOtpCodeAction,
  finalizeForgotPasswordAction,
} from "@/app/actions/profile-forgot-auth";
import { checkForgotBlockStatus } from "@/app/actions/profile-forgot-auth-guard";



const NS = "forgotcaptcha";

function emitForgotBlock(res: {
  target?: "device" | "account";
  reason?: "quota_limit" | "manual_admin" | "quota_72h";
  blockedUntil?: string | null;
}) {
  const detail: AuthBlockState & { blockedUntil?: string | null } = {
    target: res.target || "account",
    mode: res.reason === "manual_admin" ? "permanent" : "temporary",
    blockedUntil: res.blockedUntil ?? null,
  };
  window.dispatchEvent(new CustomEvent("auth:blocked", { detail }));
}

function ForgotPasswordContent() {
  const swal = useSwal();
  const alertMw = useMemo(() => createForgotAlertMiddleware(swal), [swal]);
  const { text } = useAppTranslation(NS);
  const stepText = FALLBACK_FORGOT_CAPTCHA.forgotEmailStep;

  const {
    step,
    setStep,
    email,
    setEmail,
    recoveryToken,
    setRecoveryToken,
    finalToolLoading,
    setFinalToolLoading,
    redirectMode,
  } = useProfileForgot();

  const [isCaptchaValid, setIsCaptchaValid] = useState(false);
  const [captchaError, setCaptchaError] = useState<string | null>(null);
  const [captchaResetKey, setCaptchaResetKey] = useState(0);

  const [otpDigits, setOtpDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [otpTimer, setOtpTimer] = useState(120);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [recaptchaToken, setRecaptchaToken] = useState("");

  const resetCaptchaState = () => {
    setIsCaptchaValid(false);
    setCaptchaError(null);
    setCaptchaResetKey((k) => k + 1);
  };

  const handleStepOneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCaptchaError(null);

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      await alertMw.notifyError(
        "Email Required",
        "Please enter your email address."
      );
      return;
    }

    if (!isCaptchaValid) {
      const msg = "Enter the verification code shown above.";
      setCaptchaError(msg);
      await alertMw.notifyWarning("Verification Failed", msg);
      return;
    }

    const guardStatus = await checkForgotBlockStatus(cleanEmail);
    if (guardStatus.blocked) {
      resetCaptchaState();
      emitForgotBlock(guardStatus);
      return;
    }

    const res = await sendForgotOtpAction({
      email: cleanEmail,
      captchaToken: "verified",
      captchaInput: "verified",
    });

    resetCaptchaState();

    if (!res.ok) {
      if (res.forgotBlocked) {
        emitForgotBlock(res);
        return;
      }
      await alertMw.notifyByCode(res.code, res.error);
      return;
    }

    setEmail(cleanEmail);
    setOtpDigits(["", "", "", "", "", ""]);
    setOtpError(null);
    setOtpTimer(120);
    setRecoveryToken(undefined);
    setStep(2);
    await alertMw.notifySuccess("OTP Sent", `Code sent to ${cleanEmail}`);
  };

  const handleVerifyOtp = useCallback(
    async (joinedOtp: string) => {
      if (isVerifying) return;
      setIsVerifying(true);
      setOtpError(null);

      try {
        const res = await verifyForgotOtpCodeAction({
          email,
          otp: joinedOtp,
        });

        if (!res.ok) {
          if (res.forgotBlocked) {
            emitForgotBlock(res);
            return;
          }
          setOtpError(res.error);
          await alertMw.notifyError("Invalid OTP", res.error);
          return;
        }

        if (res.accessToken) {
          setRecoveryToken(res.accessToken);
        }
        setStep(3);
      } finally {
        setIsVerifying(false);
      }
    },
    [alertMw, email, isVerifying, setRecoveryToken, setStep]
  );

  const handleResendOtp = async () => {
    if (isResending) return;
    setIsResending(true);

    try {
      const guardStatus = await checkForgotBlockStatus(email);
      if (guardStatus.blocked) {
        emitForgotBlock(guardStatus);
        return;
      }

      const res = await sendForgotOtpAction({
        email,
        captchaToken: "verified",
        captchaInput: "verified",
      });

      if (!res.ok) {
        if (res.forgotBlocked) {
          emitForgotBlock(res);
          return;
        }
        await alertMw.notifyError("Couldn't Send Code", res.error);
        return;
      }

      setOtpDigits(["", "", "", "", "", ""]);
      setOtpError(null);
      setOtpTimer(120);
      setRecoveryToken(undefined);
      await alertMw.notifySuccess(
        "Code Sent",
        "A new verification code has been sent."
      );
    } finally {
      setIsResending(false);
    }
  };

  const handleStepThreeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (finalToolLoading) return;

    const passError = validateNewPassword(newPassword);
    if (passError) {
      await alertMw.notifyError("Weak Password", passError);
      return;
    }

    if (newPassword !== confirmPassword) {
      await alertMw.notifyError(
        "Passwords Don't Match",
        "New password and confirm password do not match."
      );
      return;
    }

    if (process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY && !recaptchaToken) {
      await alertMw.notifyWarning(
        "Verification Required",
        "Complete the security check to continue."
      );
      return;
    }

    const res = await finalizeForgotPasswordAction({
      email,
      accessToken: recoveryToken,
      newPassword,
      recaptchaToken,
    });

    if (!res.ok) {
      await alertMw.notifyError("Password Reset Failed", res.error);
      return;
    }

    await alertMw.notifySuccess("Password Updated Successfully");
    setFinalToolLoading(true);

    const withTimeout = (p: Promise<unknown>, ms = 2500) =>
      Promise.race([p, new Promise((resolve) => setTimeout(resolve, ms))]);

    try {
      const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
      );

      await withTimeout(supabase.auth.signOut({ scope: "local" }).catch(() => {}));
      await withTimeout(Promise.resolve(logoutUser()).catch(() => {}));
    } finally {
      window.location.assign("/login?next=%2Fprofile");
    } 
  };

  return (
    <div className="relative w-full space-y-5">
      {finalToolLoading && (
        <ToolLoader
          fullScreen
          lockScroll
          size="sm"
          label="Redirecting to Login..."
        />
      )}

      <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-600/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white sm:text-xl">
              {text("forgotEmailStep.title", stepText.title)}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
              {text("forgotEmailStep.subtitle", stepText.subtitle)}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 rounded-2xl border border-slate-200/90 bg-white p-2.5 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-3">
        {[
          { id: 1, label: "Step 1" },
          { id: 2, label: "Step 2" },
          { id: 3, label: "Step 3" },
        ].map((item) => {
          const isCurrent = step === item.id;
          const isCompleted = step > item.id;
          return (
            <div
              key={item.id}
              className={`rounded-xl px-2.5 py-2 text-center text-[9px] font-semibold transition sm:px-3 sm:text-xs ${
                isCurrent
                  ? "bg-blue-600 text-white shadow-2xs"
                  : isCompleted
                    ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                    : "bg-slate-50 text-slate-500 dark:bg-slate-950/60 dark:text-slate-400"
              }`}
            >
              {item.label}
            </div>
          );
        })}
      </div>

      {step === 1 && (
        <ForgotEmailStep
          key={`step1-${captchaResetKey}`}
          email={email}
          onEmailChange={setEmail}
          onCaptchaValidChange={(v) => {
            setIsCaptchaValid(v);
            if (v) setCaptchaError(null);
          }}
          captchaError={captchaError}
          loading={false}
          onSubmit={handleStepOneSubmit}
        />
      )}

      {step === 2 && (
        <ForgotOtpStep
          email={email}
          otpDigits={otpDigits}
          onOtpDigitsChange={setOtpDigits}
          otpTimer={otpTimer}
          onTickTimer={() => setOtpTimer((t) => (t > 0 ? t - 1 : 0))}
          otpError={otpError}
          setOtpError={setOtpError}
          isVerifying={isVerifying}
          isResending={isResending}
          onVerify={handleVerifyOtp}
          onResend={handleResendOtp}
          onBack={() => {
            resetCaptchaState();
            setStep(1);
          }}
        />
      )}

      {step === 3 && (
        <ForgotPasswordResetStep
          email={email}
          newPassword={newPassword}
          confirmPassword={confirmPassword}
          onNewPasswordChange={setNewPassword}
          onConfirmPasswordChange={setConfirmPassword}
          onRecaptchaChange={setRecaptchaToken}
          loading={finalToolLoading}
          onBack={() => setStep(2)}
          onSubmit={handleStepThreeSubmit}
        />
      )}
    </div>
  );
}

export default function ForgotPasswordPage() {
  const searchParams = useSearchParams();
  const hydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  if (!hydrated) {
    return <ForgotPasswordSkeleton />;
  }

  const initialEmail = searchParams.get("email")?.trim().toLowerCase() ?? "";

  const redirectMode: ForgotRedirectMode =
    searchParams.get("from") === "profile"
      ? "direct_profile"
      : "login_next_profile";


  return (
    <ProfileForgotProvider
      initialEmail={initialEmail}
      defaultRedirectMode={redirectMode}
    >
      <ForgotPasswordContent />
    </ProfileForgotProvider>
  );
}