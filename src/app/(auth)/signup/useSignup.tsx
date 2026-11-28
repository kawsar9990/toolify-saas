"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { notify } from "@/lib/notify";
import { useAuth } from "@/context/AuthContext";
import {
  getSignupOtpEnabled,
  requestSignupOtp,
  verifySignupOtpAndCreateUser,
} from "@/app/actions/auth";
export type StepType = 1 | 2 | 3;

export function useSignup() {
  const router = useRouter();
  const { refreshAuth } = useAuth();
  const [step, setStep] = useState<StepType>(1);
  const [signupOtpEnabled, setSignupOtpEnabled] = useState<boolean>(true);
  const [isSubmittingStepTwo, setIsSubmittingStepTwo] = useState<boolean>(false);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState<string>("");

  const [gender, setGender] = useState("");
  const [nationality, setNationality] = useState("Bangladeshi");
  const [recaptchaChecked, setRecaptchaChecked] = useState(false);
  const [recaptchaToken, setRecaptchaToken] = useState<string>("");

  const [otpCode, setOtpCode] = useState(["", "", "", "", "", ""]);
  const [otpTimer, setOtpTimer] = useState<number>(120);
  const [otpError, setOtpError] = useState<string>("");
  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  const [isResending, setIsResending] = useState<boolean>(false);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [ipBlocked, setIpBlocked] = useState<boolean>(false);
  const [ipBlockReason, setIpBlockReason] = useState<"temporary" | "permanent" | undefined>(undefined);

  
  useEffect(() => {
    if (!ipBlocked || !ipBlockReason) return;

    window.dispatchEvent(
      new CustomEvent("auth:blocked", {
        detail: { target: "device", mode: ipBlockReason },
      })
    );
  }, [ipBlocked, ipBlockReason]);


  useEffect(() => {
    let active = true;
    getSignupOtpEnabled().then((enabled) => {
      if (active) setSignupOtpEnabled(enabled);
    });
    return () => {
      active = false;
    };
  }, []);


  const validateStrongPassword = (pass: string) => {
    if (!pass) return "Password is required.";
    if (/\s/.test(pass)) return "Password cannot contain spaces.";
    if (/["'\\`]/.test(pass)) {
      return "Password cannot contain quotes (\", ', `) or backslash (\\).";
    }
    if (pass.length < 8) return "Password must be at least 8 characters long.";
    if (pass.length > 64) return "Password must be 64 characters or fewer.";
    if (!/[0-9]/.test(pass)) return "Include at least one number (0-9).";
    if (!/[a-z]/.test(pass)) return "Include at least one lowercase letter (a-z).";
    if (!/[A-Z]/.test(pass)) return "Include at least one uppercase letter (A-Z).";
    return "";
  };

  const validateEmail = (val: string) => {
    if (!val.trim()) return "Email is required.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim())) {
      return "Please enter a valid email address.";
    }
    return "";
  };

  const validatePhone = (val: string) => {
    if (!val.trim()) return "Phone number is required.";
    if (!/^\d+$/.test(val.trim())) return "Phone number can contain digits only.";
    if (val.trim().length < 6) return "Enter a valid phone number.";
    return "";
  };

  const validateSingleField = (fieldKey: string): string => {
    switch (fieldKey) {
      case "firstName":
        if (!firstName) return "First name is required.";
        if (firstName.length > 50) return "First name must be 50 characters or less.";
        if (!/^\p{L}+$/u.test(firstName)) {
          return "First name must contain letters only. No spaces, numbers or symbols.";
        }
        return "";
      case "lastName":
        if (!lastName) return "Last name is required.";
        if (lastName.length > 50) return "Last name must be 50 characters or less.";
        if (!/^\p{L}+$/u.test(lastName)) {
          return "Last name must contain letters only. No spaces, numbers or symbols.";
        }
        return "";
      case "email":
        return validateEmail(email);
      case "phone":
        return validatePhone(phone);
      case "password":
        return validateStrongPassword(password);
      case "confirmPassword":
        if (!confirmPassword) {
          return "Confirm password is required.";
        }
        if (/\s/.test(confirmPassword)) {
          return "Confirm password cannot contain spaces.";
        }
        if (confirmPassword !== password) {
          return "Passwords do not match.";
        }
        return "";
      case "gender":
        return gender ? "" : "Please select your gender.";
      case "nationality":
        return nationality.trim() ? "" : "Nationality is required.";
      default:
        return "";
    }
  };


  const handleFieldKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement | HTMLSelectElement>,
    fieldKey: string,
    nextElementId?: string
  ) => {
    if (e.key !== "Enter") return;

    const err = validateSingleField(fieldKey);
    if (err) {
      e.preventDefault();
      setFieldErrors((prev) => ({ ...prev, [fieldKey]: err }));
      e.currentTarget.focus();
      return;
    }

    if (nextElementId) {
      e.preventDefault();
      const nextEl = document.getElementById(nextElementId) as HTMLElement | null;
      nextEl?.focus();
    }
  };

  const getFieldStatusClass = (key: string, isValid: boolean) => {
    if (fieldErrors[key]) {
      return "border-rose-500 dark:border-rose-500 ring-2 ring-rose-500/25 accent-rose-500";
    }
    if (isValid) {
      return "border-emerald-500 dark:border-emerald-500 ring-2 ring-emerald-500/20 accent-emerald-500";
    }
    return "border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500";
  };



  const handleStepOneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};

    const fnErr = validateSingleField("firstName");
    const lnErr = validateSingleField("lastName");
    const emErr = validateSingleField("email");
    const phErr = validateSingleField("phone");
    const pwErr = validateSingleField("password");
    const cpwErr = validateSingleField("confirmPassword");

    if (fnErr) errs.firstName = fnErr;
    if (lnErr) errs.lastName = lnErr;
    if (emErr) errs.email = emErr;
    if (phErr) errs.phone = phErr;
    if (pwErr) errs.password = pwErr;
    if (cpwErr) errs.confirmPassword = cpwErr;

    if (!turnstileToken) {
      errs.turnstile = "Please complete the Cloudflare security check.";
    }

    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setStep(2);
  };


  const handleStepTwoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmittingStepTwo) return;

    const errs: Record<string, string> = {};
    const gErr = validateSingleField("gender");
    const nErr = validateSingleField("nationality");
    if (gErr) errs.gender = gErr;
    if (nErr) errs.nationality = nErr;
    if (!recaptchaChecked || !recaptchaToken) {
      errs.recaptcha = "Please verify 'I'm not a robot'.";
    }

    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setIsSubmittingStepTwo(true);
    try {
      const res = await requestSignupOtp({
        firstName,
        lastName,
        email,
        phone,
        password,
        gender,
        nationality,
        turnstileToken,
        recaptchaToken,
      });

      if (!res.ok) {
        if ("ipBlocked" in res && res.ipBlocked) {
          setIpBlocked(true);
          setIpBlockReason(res.blockReason);
        }
        const msg = res.error || "Could not process sign up. Please try again.";
        setFieldErrors((prev) => ({
          ...prev,
          submit: msg,
        }));
        notify.warning(msg);
        setIsSubmittingStepTwo(false);
        return;
      }

      if (!res.otpRequired) {
        await refreshAuth();
        notify.success("Account created successfully!");
        setIsSubmittingStepTwo(false);
        router.replace("/");
        router.refresh();
        return;
      }

      notify.success("Verification code sent to your email.");
      setOtpCode(["", "", "", "", "", ""]);
      setOtpError("");
      setIsVerifying(false);
      setOtpTimer(120);
      setStep(3);
    } catch {
      const msg = "Network error occurred. Please try again.";
      setFieldErrors((prev) => ({
        ...prev,
        submit: msg,
      }));
      notify.warning(msg);
    } finally {
      setIsSubmittingStepTwo(false);
    }
  };



  const submitOtpVerification = async (code: string) => {
    if (otpTimer <= 0 || isVerifying) return false;
    setOtpError("");
    setIsVerifying(true);

    try {
      const res = await verifySignupOtpAndCreateUser({
        firstName,
        lastName,
        email,
        phone,
        password,
        gender,
        nationality,
        otp: code,
      });

      if (!res.ok) {
        if ("ipBlocked" in res && res.ipBlocked) {
          setIpBlocked(true);
          setIpBlockReason(res.blockReason);
        }
        const msg = res.error || "Invalid verification code. Please try again.";
        setIsVerifying(false);
        setOtpError(msg);
        notify.warning(msg);
        return false;
      }
      await refreshAuth();
      notify.success("Email verified! Account created.");
      router.push("/");
      router.refresh();
      return true;
    } catch {
      const msg = "Verification failed. Please try again.";
      setIsVerifying(false);
      setOtpError(msg);
      notify.warning(msg);
      return false;
    }
  };



  const handleBack = () => {
    setFieldErrors({});
    if (step === 3) {
      setStep(2);
    } else if (step === 2) {
      setRecaptchaChecked(false);
      setRecaptchaToken("");
      setStep(1);
    }
  };



  const handleOtpChange = (index: number, value: string) => {
    if (otpTimer <= 0) {
      setOtpError("OTP has expired. Please request a new code.");
      return;
    }

    if (!/^\d*$/.test(value)) return;
    setOtpError("");
    const updated = [...otpCode];
    updated[index] = value.slice(-1);
    setOtpCode(updated);

    if (value && index < 5) {
      const nextInput = document.getElementById(`signup-otp-${index + 1}`);
      nextInput?.focus();
    }
  };



  const handleOtpKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Backspace" && !otpCode[index] && index > 0) {
      const prevInput = document.getElementById(`signup-otp-${index - 1}`);
      prevInput?.focus();
    }
  };


  const handleOtpPaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (otpTimer <= 0 || isVerifying) return;

    const pastedData = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);

    if (!pastedData) return;

    const updated = [...otpCode];
    pastedData.split("").forEach((char, i) => {
      updated[i] = char;
    });
    setOtpCode(updated);
    setOtpError("");

    const focusIdx = Math.min(pastedData.length, 5);
    document.getElementById(`signup-otp-${focusIdx}`)?.focus();
  };


  useEffect(() => {
    if (step !== 3 || otpTimer <= 0) return;
    const interval = setInterval(() => {
      setOtpTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [step, otpTimer]);

  const formattedOtpTime = `${String(Math.floor(otpTimer / 60)).padStart(
    2,
    "0"
  )}:${String(otpTimer % 60).padStart(2, "0")}`;



  const handleResendOtp = async () => {
    if (otpTimer > 0 || isResending || isVerifying) return;

    setOtpError("");
    setIsResending(true);
    try {
      const res = await requestSignupOtp({
        firstName,
        lastName,
        email,
        phone,
        password,
        gender,
        nationality,
        turnstileToken,
        recaptchaToken,
      });

      if (!res.ok) {
        if ("ipBlocked" in res && res.ipBlocked) {
          setIpBlocked(true);
          setIpBlockReason(res.blockReason);
        }
        const msg = res.error || "Could not resend OTP right now.";
        setOtpError(msg);
        notify.warning(msg);
        return;
      }

      notify.success("New verification code sent.");
      setOtpCode(["", "", "", "", "", ""]);
      setOtpTimer(120);
      document.getElementById("signup-otp-0")?.focus();
    } catch {
      const msg = "Failed to resend OTP. Try again.";
      setOtpError(msg);
      notify.warning(msg);
    } finally {
      setIsResending(false);
    }
  };


  
  const isPasswordStrong =
    validateStrongPassword(password) === "" && password.length > 0;
  const isConfirmPasswordValid =
    isPasswordStrong && confirmPassword === password;

  return {
    step,
    signupOtpEnabled,
    isSubmittingStepTwo,
    firstName, setFirstName,
    lastName, setLastName,
    email, setEmail,
    phone, setPhone,
    password, setPassword,
    confirmPassword, setConfirmPassword,
    showPassword, setShowPassword,
    showConfirmPassword, setShowConfirmPassword,
    turnstileToken, setTurnstileToken,
    gender, setGender,
    nationality, setNationality,
    recaptchaChecked, setRecaptchaChecked,
    recaptchaToken, setRecaptchaToken,
    otpCode,
    otpTimer,
    otpError,
    setOtpError,
    isVerifying,
    setIsVerifying,
    isResending,
    formattedOtpTime,
    handleResendOtp,
    fieldErrors, setFieldErrors,
    validateStrongPassword,
    validateEmail,
    validatePhone,
    getFieldStatusClass,
    handleFieldKeyDown,
    handleStepOneSubmit,
    handleStepTwoSubmit,
    submitOtpVerification,
    handleBack,
    handleOtpChange,
    handleOtpKeyDown,
    handleOtpPaste,
    isPasswordStrong,
    isConfirmPasswordValid,
    ipBlocked,
    ipBlockReason,
  };
}

export type SignupState = ReturnType<typeof useSignup>;