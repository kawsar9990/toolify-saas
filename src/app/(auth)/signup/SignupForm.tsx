"use client";

import { useSignup } from "./useSignup";
import StepOne from "./StepOne";
import StepTwo from "./StepTwo";
import StepOtp from "./StepOtp";

export default function SignupPage() {
  const signup = useSignup();

  return (
    <div className="w-full space-y-6">
      {signup.step === 1 && <StepOne s={signup} />}
      {signup.step === 2 && <StepTwo s={signup} />}
      {signup.step === 3 && <StepOtp s={signup} />}
    </div>
  );
}