import { Suspense } from "react";
import type { Metadata } from "next";
import ForgotPasswordPage from "./ForgotPasswordPage";
import ForgotPasswordSkeleton from "@/components/skeleton/ProfileForgotSkeleton";
import ProfileForgotBlockGate from "@/components/auth/ProfileForgotBlockGate";

export const metadata: Metadata = {
  title: "Forgot Password | Toolify",
  description:
    "Reset your Toolify account password securely using your email address, security verification, and a 6-digit OTP code.",
};



export default async function Page() {
  return (
   <Suspense fallback={<ForgotPasswordSkeleton />}>
      <ProfileForgotBlockGate>
      <ForgotPasswordPage />
      </ProfileForgotBlockGate>
    </Suspense>
  )
}