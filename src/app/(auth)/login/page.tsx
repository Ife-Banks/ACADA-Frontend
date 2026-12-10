import type { Metadata } from "next";
import { AppHomeLink } from "@/components/layouts/AppHomeLink";
import { LoginForm } from "@/components/app/auth/LoginForm";

export const metadata: Metadata = { title: "Sign In" };

export default function LoginPage() {
  return (
    <div className="auth-login-page">
      <AppHomeLink className="auth-mobile-brand" ariaLabel="CoopLedger home">
        <span className="auth-brand-mark">C</span>
        <span>CoopLedger <small>COOPERATIVE</small></span>
      </AppHomeLink>

      <h1 className="sr-only">Sign in to your cooperative account</h1>
      <LoginForm />
    </div>
  );
}
