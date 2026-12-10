import type { Metadata } from "next";
import { AppHomeLink } from "@/components/layouts/AppHomeLink";
import { Suspense } from "react";
import { AcceptInvitationForm } from "@/components/app/auth/AcceptInvitationForm";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Accept Invitation" };

export default function AcceptInvitationPage() {
  return (
    <div className="auth-login-page">
      <AppHomeLink className="auth-mobile-brand" ariaLabel="CoopLedger home">
        <span className="auth-brand-mark">C</span>
        <span>CoopLedger <small>COOPERATIVE</small></span>
      </AppHomeLink>

      <h1 className="sr-only">Set your account password</h1>
      <Suspense
        fallback={
          <div className="flex flex-col gap-3">
            <Skeleton className="h-72 w-full rounded-3xl" />
          </div>
        }
      >
        <AcceptInvitationForm />
      </Suspense>
    </div>
  );
}
