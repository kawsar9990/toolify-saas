import type { Metadata } from "next";
import SignupPage from "@/app/(auth)/signup/SignupForm";

export const metadata: Metadata = {
  title: "Create your account | Toolify",
  description:
    "Sign up for Toolify with your email and phone number. Verify with a 6-digit OTP and start using all tools.",
};

export const instant = false;

export default function SignupRoutePage() {
  return (
    <div data-hide-shell="true">
      <SignupPage />
    </div>
  );
}
