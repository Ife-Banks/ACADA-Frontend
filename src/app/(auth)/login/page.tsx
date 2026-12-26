import type { Metadata } from "next";
import { AppHomeLink } from "@/components/layouts/AppHomeLink";
import { LoginForm } from "@/components/app/auth/LoginForm";
import { ProductLogo } from "@/components/layouts/ProductBrand";

export const metadata: Metadata = { title: "Sign In" };

export default function LoginPage() {
  return (
    <div className="auth-login-page">
      <AppHomeLink href="/" className="auth-mobile-brand" ariaLabel="CoopLedger landing page">
        <ProductLogo className="auth-product-logo" />
      </AppHomeLink>

      <h1 className="sr-only">Sign in to your cooperative account</h1>
      <LoginForm />
    </div>
  );
}
