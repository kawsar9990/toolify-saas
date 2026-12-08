"use client";

import React, { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSwal } from "@/context/SwalContext";
import { createForgotAlertMiddleware } from "@/utils/sweetalert/forgot-alert";
import type { AuthBlockState } from "@/app/(auth)/blockdeviceview/BlockedDeviceView";
import ForgotEmailStep from "./ForgotStepOne";
import ForgotOtpStep from "./ForgotOtp";
import ForgotPasswordResetStep, {
  validateNewPassword,
} from "./ForgotPasswordResetStep";
import ForgotPasswordSkeleton from "@/components/skeleton/ForgotPasswordSkeleton";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";
import {
  sendForgotOtpAction,
  verifyForgotOtpCodeAction,
  finalizeForgotPasswordAction,
} from "@/app/actions/forgot-auth";



function emitForgotBlock(res: {
  target?: "device" | "account";
  reason?: "quota_limit" | "manual_admin";
}) {
  const detail: AuthBlockState = {
    target: res.target || "device",
    mode: res.reason === "manual_admin" ? "permanent" : "temporary",
  };
  window.dispatchEvent(new CustomEvent<AuthBlockState>("auth:blocked", { detail }));
}


export default function ForgotPasswordPage() {
  const searchParams = useSearchParams();
  const swal = useSwal();
  const router = useRouter();
  const alertMw = useMemo(() => createForgotAlertMiddleware(swal), [swal]);

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const hydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const [submitting, setSubmitting] = useState(false);

  const [email, setEmail] = useState(
    () => searchParams.get("email")?.trim().toLowerCase() ?? ""
  );
  const [isCaptchaValid, setIsCaptchaValid] = useState(false);
  const [captchaError, setCaptchaError] = useState<string | null>(null);

  const [otpDigits, setOtpDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [otpTimer, setOtpTimer] = useState(120);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);

  const [recoveryToken, setRecoveryToken] = useState<string | undefined>(undefined);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [recaptchaToken, setRecaptchaToken] = useState("");

  const handleStepOneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCaptchaError(null);

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      await alertMw.notifyError("Email Required", "Please enter your email address.");
      return;
    }

    if (!isCaptchaValid) {
      const msg = "Enter the verification code shown above.";
      setCaptchaError(msg);
      await alertMw.notifyWarning("Verification Failed", msg);
      return;
    }

    setSubmitting(true);
    try {
      const res = await sendForgotOtpAction({
        email: cleanEmail,
        captchaToken: "verified",
        captchaInput: "verified",
      });

      if (!res.ok) {
        if (res.forgotBlocked) {
          emitForgotBlock(res);
          return;
        }
        setSubmitting(false);
        await alertMw.notifyByCode(res.code, res.error);
        return;
      }

      setEmail(cleanEmail);
      setOtpDigits(["", "", "", "", "", ""]);
      setOtpError(null);
      setOtpTimer(120);
      setRecoveryToken(undefined);
      setStep(2);
      setSubmitting(false);
      await alertMw.notifySuccess(
        "OTP Sent", `Code sent to ${cleanEmail}`
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = useCallback(
    async (joinedOtp: string) => {
      if (isVerifying) return;
      setIsVerifying(true);
      setSubmitting(true);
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
          setSubmitting(false);
          await alertMw.notifyError("Invalid OTP", res.error);
          return;
        }

        if (res.accessToken) {
          setRecoveryToken(res.accessToken);
        }
        setStep(3);
      } finally {
        setIsVerifying(false);
        setSubmitting(false);
      }
    },
    [alertMw, email, isVerifying]
  );

  const handleResendOtp = async () => {
    if (isResending) return;
    setIsResending(true);
    setSubmitting(true);

    try {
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
        setSubmitting(false);
        await alertMw.notifyError("Couldn't Send Code", res.error);
        return;
      }

      setOtpDigits(["", "", "", "", "", ""]);
      setOtpError(null);
      setOtpTimer(120);
      setRecoveryToken(undefined);
      setSubmitting(false);
      await alertMw.notifySuccess("Code Sent", `A new verification code has been sent.`);
    } finally {
      setIsResending(false);
      setSubmitting(false);
    }
  };


  const handleStepThreeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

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

    setSubmitting(true);
    try {
      const res = await finalizeForgotPasswordAction({
        email,
        accessToken: recoveryToken,
        newPassword,
        recaptchaToken,
      });

      if (!res.ok) {
        setSubmitting(false);
        await alertMw.notifyError("Password Reset Failed", res.error);
        return;
      }

      setSubmitting(false);
      await alertMw.notifySuccess(
        "Password Updated Successfully",
      );
      router.replace("/");
    } finally {
      setSubmitting(false);
    }
  };

  if (!hydrated) {
    return <ForgotPasswordSkeleton />;
  }

  return (
    <div className="relative w-full space-y-6">

      {submitting && (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-white/70 backdrop-blur-sm dark:bg-slate-950/70"
        >
          <ToolLoader label="Processing..." size="md" fullScreen={false} />
        </div>
      )}

      {step === 1 && (
        <ForgotEmailStep
          email={email}
          onEmailChange={setEmail}
          onCaptchaValidChange={(v) => {
            setIsCaptchaValid(v);
            if (v) setCaptchaError(null);
          }}
          captchaError={captchaError}
          loading={submitting}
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
          onBack={() => setStep(1)}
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
          loading={submitting}
          onBack={() => setStep(2)}
          onSubmit={handleStepThreeSubmit}
        />
      )}
    </div>
  );
}