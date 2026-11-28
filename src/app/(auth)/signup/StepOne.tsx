"use client";

import { useState } from "react";
import Link from "next/link";
import { createBrowserClient } from "@supabase/ssr";
import {
  Eye,
  EyeOff,
  Phone,
  Mail,
  User,
  Lock,
  AlertCircle,
  Loader2,
} from "lucide-react";
import type { SignupState } from "./useSignup";
import { Turnstile } from "@marsidev/react-turnstile";
import { useAppTranslation } from "@/hook/useAppTranslation";
import { FALLBACK_STEP_ONE } from "@/data/auth/signup-step-one.fallback";

const NS = "signupone";

export default function StepOne({ s }: { s: SignupState }) {
  const { text } = useAppTranslation(NS);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const {
    firstName, setFirstName,
    lastName, setLastName,
    email, setEmail,
    phone, setPhone,
    password, setPassword,
    confirmPassword, setConfirmPassword,
    showPassword, setShowPassword,
    showConfirmPassword, setShowConfirmPassword,
    turnstileToken, setTurnstileToken,
    fieldErrors, setFieldErrors,
    validateStrongPassword,
    validateEmail,
    validatePhone,
    getFieldStatusClass,
    handleFieldKeyDown,
    handleStepOneSubmit,
    isPasswordStrong,
    isConfirmPasswordValid,
  } = s;

  const handleGoogleSignIn = async () => {
    if (isGoogleLoading) return;
    setIsGoogleLoading(true);
    try {
      const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
      );
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (error) {
        setFieldErrors((prev) => ({
          ...prev,
          submit:
            error.message || text("errors.googleSignInFailed", FALLBACK_STEP_ONE.errors.googleSignInFailed),
        }));
        setIsGoogleLoading(false);
      }
    } catch {
      setFieldErrors((prev) => ({
        ...prev,
        submit: text("errors.googleStartFailed", FALLBACK_STEP_ONE.errors.googleStartFailed),
      }));
      setIsGoogleLoading(false);
    }
  };

  return (
    <div className="space-y-5 animate-in fade-in duration-300">
      <div className="space-y-1.5">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          {text("title", FALLBACK_STEP_ONE.title)}
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {text("subtitle", FALLBACK_STEP_ONE.subtitle)}
        </p>
      </div>

<form onSubmit={handleStepOneSubmit} noValidate className="space-y-4">
<div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
<div className="space-y-1.5">
  <label
    htmlFor="firstName"
    className="block text-xs font-semibold capitalize tracking-wider text-slate-700 dark:text-slate-300"
  >
    {text("fields.firstNameLabel", FALLBACK_STEP_ONE.fields.firstNameLabel)}
  </label>
  <div className="relative">
    <input
      id="firstName"
      type="text"
      maxLength={30}
      value={firstName}
      onChange={(e) => {
        const val = e.target.value;
        setFirstName(val);
        setFieldErrors((prev) => ({
          ...prev,
          firstName: val.trim()
            ? ""
            : text(
                "errors.firstNameRequired",
                FALLBACK_STEP_ONE.errors.firstNameRequired
              ),
        }));
      }}
      onKeyDown={(e) => handleFieldKeyDown(e, "firstName", "lastName")}
      placeholder={text(
        "fields.firstNamePlaceholder",
        FALLBACK_STEP_ONE.fields.firstNamePlaceholder
      )}
      className={`w-full h-11 px-3.5 pl-9 pr-9 rounded-xl text-sm bg-white dark:bg-[#131926] border text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none transition-all ${getFieldStatusClass(
        "firstName",
        firstName.trim().length > 0
      )}`}
    />
    <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
    {fieldErrors.firstName && (
      <AlertCircle className="w-4 h-4 text-rose-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
    )}
  </div>
  {fieldErrors.firstName && (
    <p className="text-xs font-medium text-rose-500">
      {fieldErrors.firstName}
    </p>
  )}
</div>

<div className="space-y-1.5">
  <label
    htmlFor="lastName"
    className="block text-xs font-semibold capitalize tracking-wider text-slate-700 dark:text-slate-300"
  >
    {text("fields.lastNameLabel", FALLBACK_STEP_ONE.fields.lastNameLabel)}
  </label>
  <div className="relative">
    <input
      id="lastName"
      type="text"
      maxLength={30}
      value={lastName}
      onChange={(e) => {
        const val = e.target.value;
        setLastName(val);
        setFieldErrors((prev) => ({
          ...prev,
          lastName: val.trim()
            ? ""
            : text(
                "errors.lastNameRequired",
                FALLBACK_STEP_ONE.errors.lastNameRequired
              ),
        }));
      }}
      onKeyDown={(e) => handleFieldKeyDown(e, "lastName", "signupEmail")}
      placeholder={text(
        "fields.lastNamePlaceholder",
        FALLBACK_STEP_ONE.fields.lastNamePlaceholder
      )}
      className={`w-full h-11 px-3.5 pl-9 pr-9 rounded-xl text-sm bg-white dark:bg-[#131926] border text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none transition-all ${getFieldStatusClass(
        "lastName",
        lastName.trim().length > 0
      )}`}
    />
    <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
    {fieldErrors.lastName && (
      <AlertCircle className="w-4 h-4 text-rose-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
    )}
  </div>
  {fieldErrors.lastName && (
    <p className="text-xs font-medium text-rose-500">
      {fieldErrors.lastName}
    </p>
  )}
</div>
</div>

<div className="space-y-1.5">
  <label
    htmlFor="signupEmail"
    className="block text-xs font-semibold capitalize tracking-wider text-slate-700 dark:text-slate-300"
  >
    {text("fields.emailLabel", FALLBACK_STEP_ONE.fields.emailLabel)}
  </label>
  <div className="relative">
    <input
      id="signupEmail"
      type="email"
      value={email}
      onChange={(e) => {
        const val = e.target.value;
        setEmail(val);
        setFieldErrors((prev) => ({
          ...prev,
          email: validateEmail(val),
        }));
      }}
      onKeyDown={(e) => handleFieldKeyDown(e, "email", "phone")}
      placeholder={text(
        "fields.emailPlaceholder",
        FALLBACK_STEP_ONE.fields.emailPlaceholder
      )}
      className={`w-full h-11 px-3.5 pl-9 pr-9 rounded-xl text-sm bg-white dark:bg-[#131926] border text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none transition-all ${getFieldStatusClass(
        "email",
        validateEmail(email) === "" && email.trim().length > 0
      )}`}
    />
    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
    {fieldErrors.email && (
      <AlertCircle className="w-4 h-4 text-rose-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
    )}
  </div>
  {fieldErrors.email && (
    <p className="text-xs font-medium text-rose-500">
      {fieldErrors.email}
    </p>
  )}
</div>

<div className="space-y-1.5">
  <label
    htmlFor="phone"
    className="block text-xs font-semibold capitalize tracking-wider text-slate-700 dark:text-slate-300"
  >
    {text("fields.phoneLabel", FALLBACK_STEP_ONE.fields.phoneLabel)}
  </label>
  <div className="relative">
    <input
      id="phone"
      type="text"
      inputMode="numeric"
      value={phone}
      onChange={(e) => {
        const digitsOnly = e.target.value.replace(/\D/g, "");
        setPhone(digitsOnly);
        setFieldErrors((prev) => ({
          ...prev,
          phone: validatePhone(digitsOnly),
        }));
      }}
      onKeyDown={(e) => handleFieldKeyDown(e, "phone", "createPassword")}
      placeholder={text(
        "fields.phonePlaceholder",
        FALLBACK_STEP_ONE.fields.phonePlaceholder
      )}
      className={`w-full h-11 px-3.5 pl-9 pr-9 rounded-xl text-sm bg-white dark:bg-[#131926] border text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none transition-all ${getFieldStatusClass(
        "phone",
        validatePhone(phone) === "" && phone.length > 0
      )}`}
    />
    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
    {fieldErrors.phone && (
      <AlertCircle className="w-4 h-4 text-rose-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
    )}
  </div>
  {fieldErrors.phone && (
    <p className="text-xs font-medium text-rose-500">
      {fieldErrors.phone}
    </p>
  )}
</div>

    <div className="space-y-1.5">
      <label
        htmlFor="createPassword"
        className="block text-xs font-semibold capitalize tracking-wider text-slate-700 dark:text-slate-300"
      >
        {text("fields.passwordLabel", FALLBACK_STEP_ONE.fields.passwordLabel)}
      </label>
      <div className="relative">
        <input
          id="createPassword"
          type={showPassword ? "text" : "password"}
          value={password}
          maxLength={64}
          onChange={(e) => {
            const val = e.target.value;
            setPassword(val);
            setFieldErrors((prev) => ({
              ...prev,
              password: validateStrongPassword(val),
              confirmPassword:
                confirmPassword && val !== confirmPassword
                  ? text(
                      "errors.passwordsMismatch",
                      FALLBACK_STEP_ONE.errors.passwordsMismatch
                    )
                  : "",
            }));
          }}
          onKeyDown={(e) =>
            handleFieldKeyDown(e, "password", "confirmPassword")
          }
          placeholder={text(
            "fields.passwordPlaceholder",
            FALLBACK_STEP_ONE.fields.passwordPlaceholder
          )}
          className={`w-full h-11 px-3.5 pl-9 pr-16 rounded-xl text-sm bg-white dark:bg-[#131926] border text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none transition-all ${getFieldStatusClass(
            "password",
            isPasswordStrong
          )}`}
        />
        <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        {fieldErrors.password && (
          <AlertCircle className="w-4 h-4 text-rose-500 absolute right-9 top-1/2 -translate-y-1/2 pointer-events-none" />
        )}
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          aria-label={
            showPassword
              ? text(
                  "actions.hidePasswordAria",
                  FALLBACK_STEP_ONE.actions.hidePasswordAria
                )
              : text(
                  "actions.showPasswordAria",
                  FALLBACK_STEP_ONE.actions.showPasswordAria
                )
          }
          className="absolute cursor-pointer right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-1 transition-colors"
        >
          {showPassword ? (
             <Eye className="w-4 h-4" />
          ) : (
             <EyeOff className="w-4 h-4" />
          )}
        </button>
      </div>
      {fieldErrors.password && (
        <p className="text-xs font-medium text-rose-500">
          {fieldErrors.password}
        </p>
      )}
    </div>

    
    <div className="space-y-1.5">
      <label
            htmlFor="confirmPassword"
            className="block text-xs font-semibold capitalize tracking-wider text-slate-700 dark:text-slate-300"
          >
            {text(
              "fields.confirmPasswordLabel",
              FALLBACK_STEP_ONE.fields.confirmPasswordLabel
            )}
          </label>
          <div className="relative">
            <input
              id="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              value={confirmPassword}
              maxLength={64}
              onChange={(e) => {
                const val = e.target.value;
                setConfirmPassword(val);
                setFieldErrors((prev) => ({
                  ...prev,
                  confirmPassword: !val
                    ? text(
                        "errors.confirmPasswordRequired",
                        FALLBACK_STEP_ONE.errors.confirmPasswordRequired
                      )
                    : val !== password
                    ? text(
                        "errors.passwordsMismatch",
                        FALLBACK_STEP_ONE.errors.passwordsMismatch
                      )
                    : "",
                }));
              }}
              onKeyDown={(e) => handleFieldKeyDown(e, "confirmPassword")}
              placeholder={text(
                "fields.confirmPasswordPlaceholder",
                FALLBACK_STEP_ONE.fields.confirmPasswordPlaceholder
              )}
              className={`w-full h-11 px-3.5 pl-9 pr-16 rounded-xl text-sm bg-white dark:bg-[#131926] border text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none transition-all ${getFieldStatusClass(
                "confirmPassword",
                isConfirmPasswordValid
              )}`}
            />
            <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            {fieldErrors.confirmPassword && (
              <AlertCircle className="w-4 h-4 text-rose-500 absolute right-9 top-1/2 -translate-y-1/2 pointer-events-none" />
            )}
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              aria-label={
                showConfirmPassword
                  ? text(
                      "actions.hideConfirmPasswordAria",
                      FALLBACK_STEP_ONE.actions.hideConfirmPasswordAria
                    )
                  : text(
                      "actions.showConfirmPasswordAria",
                      FALLBACK_STEP_ONE.actions.showConfirmPasswordAria
                    )
              }
              className="absolute right-3 cursor-pointer top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-1 transition-colors"
            >
              {showConfirmPassword ? (
             <Eye className="w-4 h-4" />
                ) : (
                   <EyeOff className="w-4 h-4" />
                )}
            </button>
          </div>
          {fieldErrors.confirmPassword && (
            <p className="text-xs font-medium text-rose-500">
              {fieldErrors.confirmPassword}
            </p>
          )}
        </div>

        <div className="pt-1 space-y-1.5">
          <Turnstile
            siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY!}
            onSuccess={(token) => {
              setTurnstileToken(token);
              setFieldErrors((prev) => ({ ...prev, turnstile: "" }));
            }}
            onExpire={() => {
              setTurnstileToken("");
            }}
            onError={() => {
              setTurnstileToken("");
              setFieldErrors((prev) => ({
                ...prev,
                turnstile: text(
                  "errors.turnstileError",
                  FALLBACK_STEP_ONE.errors.turnstileError
                ),
              }));
            }}
            options={{
              theme: "auto",
              size: "flexible",
            }}
          />
          {fieldErrors.turnstile && (
            <p className="text-xs font-medium text-rose-500">
              {fieldErrors.turnstile}
            </p>
          )}
        </div>

        {fieldErrors.submit && (
          <p className="text-xs font-medium text-rose-500">
            {fieldErrors.submit}
          </p>
        )}

        <button
          type="submit"
          disabled={!turnstileToken}
          className={`w-full h-11 rounded-xl font-semibold text-sm text-white transition-all ${
            turnstileToken
              ? "bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 active:scale-[0.99] shadow-lg shadow-violet-600/20 cursor-pointer"
              : "bg-slate-400 dark:bg-slate-800 text-slate-200 dark:text-slate-500 cursor-not-allowed opacity-70"
          }`}
        >
          {turnstileToken
            ? text("actions.submitReady", FALLBACK_STEP_ONE.actions.submitReady)
            : text(
                "actions.submitCaptchaRequired",
                FALLBACK_STEP_ONE.actions.submitCaptchaRequired
              )}
        </button>
      </form>

      <div className="relative flex items-center py-1">
        <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
        <span className="shrink mx-3 text-xs font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">
          {text("actions.dividerOr", FALLBACK_STEP_ONE.actions.dividerOr)}
        </span>
        <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
      </div>

      <button
        type="button"
        onClick={handleGoogleSignIn}
        disabled={isGoogleLoading}
        className="w-full h-11 rounded-xl font-medium text-sm bg-white dark:bg-[#131926] hover:bg-slate-100 dark:hover:bg-[#1A2234] text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-800 flex items-center justify-center gap-2.5 transition-all cursor-pointer disabled:opacity-60"
      >
        {isGoogleLoading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>
              {text(
                "actions.googleRedirecting",
                FALLBACK_STEP_ONE.actions.googleRedirecting
              )}
            </span>
          </>
        ) : (
          <>
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.22 1.18-3.25 0-6-2.19-6.98-5.14H1.01v3.14C3.05 21.2 7.24 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.02 14.03c-.25-.74-.39-1.54-.39-2.36 0-.82.14-1.62.39-2.36V6.17H1.01C.37 7.45 0 8.89 0 10.42s.37 2.97 1.01 4.25l4.01-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.79 0 3.41.62 4.68 1.82l3.51-3.51C18.07 1.19 15.3 0 12 0 7.24 0 3.05 2.8 1.01 6.83l4.01 3.14c.98-2.95 3.73-5.22 6.98-5.22Z"
              />
            </svg>
            <span>
              {text(
                "actions.googleContinue",
                FALLBACK_STEP_ONE.actions.googleContinue
              )}
            </span>
          </>
        )}
      </button>

      <p className="text-center text-xs sm:text-sm text-slate-600 dark:text-slate-400 pt-1">
        {text(
          "actions.alreadyHaveAccount",
          FALLBACK_STEP_ONE.actions.alreadyHaveAccount
        )}{" "}
        <Link
          href="/login"
          className="font-semibold text-slate-900 dark:text-white hover:text-violet-600 dark:hover:text-violet-400 transition-colors"
        >
          {text("actions.logInLink", FALLBACK_STEP_ONE.actions.logInLink)}
        </Link>
      </p>
    </div>
  );
}