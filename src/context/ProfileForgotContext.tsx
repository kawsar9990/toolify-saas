"use client";

import React, { createContext, useContext, useMemo, useState } from "react";

export type ForgotRedirectMode = "login_next_profile" | "direct_profile";

interface ProfileForgotContextValue {
  step: 1 | 2 | 3;
  setStep: React.Dispatch<React.SetStateAction<1 | 2 | 3>>;
  email: string;
  setEmail: React.Dispatch<React.SetStateAction<string>>;
  recoveryToken: string | undefined;
  setRecoveryToken: React.Dispatch<React.SetStateAction<string | undefined>>;
  finalToolLoading: boolean;
  setFinalToolLoading: React.Dispatch<React.SetStateAction<boolean>>;
  redirectMode: ForgotRedirectMode;
  setRedirectMode: React.Dispatch<React.SetStateAction<ForgotRedirectMode>>;
  resetForgotFlow: () => void;
}

const ProfileForgotContext = createContext<ProfileForgotContextValue | undefined>(
  undefined
);

export function ProfileForgotProvider({
  children,
  initialEmail = "",
  defaultRedirectMode = "login_next_profile",
}: {
  children: React.ReactNode;
  initialEmail?: string;
  defaultRedirectMode?: ForgotRedirectMode;
}) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [email, setEmail] = useState<string>(initialEmail);
  const [recoveryToken, setRecoveryToken] = useState<string | undefined>(
    undefined
  );
  const [finalToolLoading, setFinalToolLoading] = useState<boolean>(false);
  const [redirectMode, setRedirectMode] =
    useState<ForgotRedirectMode>(defaultRedirectMode);

  const resetForgotFlow = () => {
    setStep(1);
    setRecoveryToken(undefined);
    setFinalToolLoading(false);
  };

  const value = useMemo(
    () => ({
      step,
      setStep,
      email,
      setEmail,
      recoveryToken,
      setRecoveryToken,
      finalToolLoading,
      setFinalToolLoading,
      redirectMode,
      setRedirectMode,
      resetForgotFlow,
    }),
    [
      step,
      email,
      recoveryToken,
      finalToolLoading,
      redirectMode,
    ]
  );

  return (
    <ProfileForgotContext.Provider value={value}>
      {children}
    </ProfileForgotContext.Provider>
  );
}

export function useProfileForgot() {
  const ctx = useContext(ProfileForgotContext);
  if (!ctx) {
    throw new Error(
      "useProfileForgot must be used inside ProfileForgotProvider"
    );
  }
  return ctx;
}