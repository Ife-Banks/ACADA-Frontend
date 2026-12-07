import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AcceptInvitationForm } from "@/components/app/auth/AcceptInvitationForm";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Accept Invitation" };

export default function AcceptInvitationPage() {
  return (
    <div className="auth-login-page">
      <Link href="/" className="auth-mobile-brand" aria-label="ACADA Cooperative home">
        <span className="auth-brand-mark">A</span>
        <span>ACADA <small>COOPERATIVE</small></span>
      </Link>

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
