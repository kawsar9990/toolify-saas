import { Suspense } from "react";
import type { Metadata } from "next";
import ForgotPasswordPage from "./ForgotPasswordPage";
import ForgotPasswordSkeleton from "@/components/skeleton/ForgotPasswordSkeleton";

export const metadata: Metadata = {
  title: "Forgot Password | Toolify",
  description:
    "Reset your Toolify account password securely using your email address, security verification, and a 6-digit OTP code.",
};

export const instant = false;

export default function Page() {
  return (
    <div data-hide-shell="true" className="w-full">
      <Suspense fallback={<ForgotPasswordSkeleton />}>
        <ForgotPasswordPage />
      </Suspense>
    </div>
  );
}