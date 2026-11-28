"use client";

import {
  ArrowLeft,
  UserCheck,
  Globe,
  AlertCircle,
  Loader2,
} from "lucide-react";

import type { SignupState } from "./useSignup";
import RecaptchaBox from "./RecaptchaBox";
import { useAppTranslation } from "@/hook/useAppTranslation";
import { FALLBACK_STEP_TWO } from "@/data/auth/signup-step-two.fallback";

const NS = "signuptwo";

export default function StepTwo({ s }: { s: SignupState }) {
  const { text } = useAppTranslation(NS);

  const {
    gender,
    setGender,
    nationality,
    setNationality,
    setRecaptchaChecked,
    setRecaptchaToken,
    fieldErrors,
    setFieldErrors,
    getFieldStatusClass,
    handleStepTwoSubmit,
    handleBack,
    isSubmittingStepTwo,
    signupOtpEnabled,
  } = s;

  return (
    <div className="space-y-5 animate-in fade-in slide-in-from-right-2 duration-300">
      <button
        type="button"
        onClick={handleBack}
        disabled={isSubmittingStepTwo}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors cursor-pointer disabled:opacity-50"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>
          {text("actions.backToStepOne", FALLBACK_STEP_TWO.actions.backToStepOne)}
        </span>
      </button>

      <div className="space-y-1.5">
        <h2 className="text-2xl sm:text-3xl font-bold capitalize tracking-tight text-slate-900 dark:text-white">
          {text("title", FALLBACK_STEP_TWO.title)}
        </h2>

        <p className="text-sm text-slate-500 capitalize dark:text-slate-400">
          {signupOtpEnabled
            ? text(
                "subtitleOtpEnabled",
                FALLBACK_STEP_TWO.subtitleOtpEnabled
              )
            : text(
                "subtitleOtpDisabled",
                FALLBACK_STEP_TWO.subtitleOtpDisabled
              )}
        </p>
      </div>

      <form
        onSubmit={handleStepTwoSubmit}
        noValidate
        className="space-y-4"
      >
        <div className="space-y-1.5">
          <label
            htmlFor="gender"
            className="block text-xs font-semibold capitalize tracking-wider text-slate-700 dark:text-slate-300"
          >
            {text("fields.genderLabel", FALLBACK_STEP_TWO.fields.genderLabel)}
          </label>

          <div className="relative">
            <select
              id="gender"
              value={gender}
              onChange={(e) => {
                const val = e.target.value;
                setGender(val);

                setFieldErrors((prev) => ({
                  ...prev,
                  gender: val
                    ? ""
                    : text(
                        "errors.genderRequired",
                        FALLBACK_STEP_TWO.errors.genderRequired
                      ),
                }));
              }}
              className={`w-full h-11 cursor-pointer px-3.5 pl-9 pr-9 rounded-xl text-sm bg-white dark:bg-[#131926] border text-slate-900 dark:text-slate-100 focus:outline-none transition-all ${getFieldStatusClass(
                "gender",
                gender.length > 0
              )}`}
            >
              <option value="" disabled>
                {text(
                  "fields.genderOptions.placeholder",
                  FALLBACK_STEP_TWO.fields.genderOptions.placeholder
                )}
              </option>
              <option value="male">
                {text(
                  "fields.genderOptions.male",
                  FALLBACK_STEP_TWO.fields.genderOptions.male
                )}
              </option>
              <option value="female">
                {text(
                  "fields.genderOptions.female",
                  FALLBACK_STEP_TWO.fields.genderOptions.female
                )}
              </option>
              <option value="other">
                {text(
                  "fields.genderOptions.other",
                  FALLBACK_STEP_TWO.fields.genderOptions.other
                )}
              </option>
            </select>

            <UserCheck className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />

            {fieldErrors.gender && (
              <AlertCircle className="w-4 h-4 text-rose-500 absolute right-8 top-1/2 -translate-y-1/2 pointer-events-none" />
            )}
          </div>

          {fieldErrors.gender && (
            <p className="text-xs font-medium text-rose-500">
              {fieldErrors.gender}
            </p>
          )}
        </div>


        <div className="space-y-1.5">
          <label
            htmlFor="nationality"
            className="block text-xs font-semibold capitalize tracking-wider text-slate-700 dark:text-slate-300"
          >
            {text(
              "fields.nationalityLabel",
              FALLBACK_STEP_TWO.fields.nationalityLabel
            )}
          </label>

          <div className="relative">
            <input
              id="nationality"
              type="text"
              maxLength={30}
              value={nationality}
              onChange={(e) => {
                const val = e.target.value;
                setNationality(val);

                setFieldErrors((prev) => ({
                  ...prev,
                  nationality: val.trim()
                    ? ""
                    : text(
                        "errors.nationalityRequired",
                        FALLBACK_STEP_TWO.errors.nationalityRequired
                      ),
                }));
              }}
              placeholder={text(
                "fields.nationalityPlaceholder",
                FALLBACK_STEP_TWO.fields.nationalityPlaceholder
              )}
              className={`w-full h-11 px-3.5 pl-9 pr-9 rounded-xl text-sm bg-white dark:bg-[#131926] border text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none transition-all ${getFieldStatusClass(
                "nationality",
                nationality.trim().length > 0
              )}`}
            />

            <Globe className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />

            {fieldErrors.nationality && (
              <AlertCircle className="w-4 h-4 text-rose-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            )}
          </div>

          {fieldErrors.nationality && (
            <p className="text-xs font-medium text-rose-500">
              {fieldErrors.nationality}
            </p>
          )}
        </div>

        <div className="pt-1 space-y-1.5">
          <RecaptchaBox
            setRecaptchaChecked={setRecaptchaChecked}
            setRecaptchaToken={setRecaptchaToken}
            setFieldErrors={setFieldErrors}
          />

          {fieldErrors.recaptcha && (
            <p className="text-xs font-medium text-rose-500">
              {fieldErrors.recaptcha}
            </p>
          )}
        </div>

        {fieldErrors.submit && (
          <p className="flex items-center gap-1.5 text-xs font-medium text-rose-500">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{fieldErrors.submit}</span>
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmittingStepTwo}
          className="w-full h-11 rounded-xl font-semibold text-sm text-white bg-gradient-to-r from-violet-600 to-emerald-600 hover:from-violet-500 hover:to-emerald-500 active:scale-[0.99] shadow-lg shadow-violet-600/20 transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-wait"
        >
          {isSubmittingStepTwo ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>
                {signupOtpEnabled
                  ? text(
                      "actions.submittingOtp",
                      FALLBACK_STEP_TWO.actions.submittingOtp
                    )
                  : text(
                      "actions.submittingCreateAccount",
                      FALLBACK_STEP_TWO.actions.submittingCreateAccount
                    )}
              </span>
            </>
          ) : signupOtpEnabled ? (
            <span>
              {text("actions.submitOtp", FALLBACK_STEP_TWO.actions.submitOtp)}
            </span>
          ) : (
            <span>
              {text(
                "actions.submitCreateAccount",
                FALLBACK_STEP_TWO.actions.submitCreateAccount
              )}
            </span>
          )}
        </button>
      </form>
    </div>
  );
}