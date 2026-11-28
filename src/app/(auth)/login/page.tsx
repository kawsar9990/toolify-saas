import type { Metadata } from "next";
import LoginPage from "@/app/(auth)/login/LoginForm";

export const metadata: Metadata = {
  title: "Login to your account | Toolify",
  description:
    "Sign in to your Toolify account using your email and password. Access all tools, manage your account, and continue your work securely.",
};

export const instant = false;

export default function Page() {
return(
    <div data-hide-shell="true">
      <LoginPage />
    </div>
  );
}