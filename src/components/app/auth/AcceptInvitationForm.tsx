"use client";

/**
 * AcceptInvitationForm — set a permanent password from an emailed invite.
 *
 * The invite email links to /accept-invitation?uid=...&token=.... This form
 * verifies the link is still valid, collects the temporary password from the
 * email plus the new password twice, and POSTs to the JSON endpoint at
 * /api/v1/auth/accept-invitation/.
 */

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowRight, Loader2, MailWarning, ShieldCheck } from "lucide-react";
import {
  acceptInvitation,
  checkInvitationLink,
} from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import { AuthCard } from "./AuthCard";
import { AuthField } from "./AuthField";
import { PasswordInput } from "./PasswordInput";
import { SuccessCard } from "./SuccessCard";
import { Skeleton } from "@/components/ui/skeleton";

const schema = z
  .object({
    temporary_password: z.string().min(1, "Enter the temporary password from your email"),
    new_password: z.string().min(8, "Use at least 8 characters"),
    confirm_password: z.string().min(1, "Confirm your new password"),
  })
  .refine((v) => v.new_password === v.confirm_password, {
    message: "Passwords do not match",
    path: ["confirm_password"],
  });

type FormValues = z.infer<typeof schema>;

/** Pull the first message out of a DRF-style field-error map. */
function fieldError(body: unknown, field: string): string | undefined {
  const errors = (body as { errors?: Record<string, unknown> })?.errors;
  const raw = errors?.[field];
  if (Array.isArray(raw) && raw.length) {
    const first = raw[0] as { message?: string } | string;
    return typeof first === "string" ? first : first?.message;
  }
  return undefined;
}

export function AcceptInvitationForm() {
  const params = useSearchParams();
  const uid = params.get("uid") ?? "";
  const token = params.get("token") ?? "";
  const [done, setDone] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const link = useQuery({
    queryKey: ["invitation-link", uid, token],
    queryFn: () => checkInvitationLink(uid, token),
    enabled: !!uid && !!token,
    retry: false,
    staleTime: Infinity,
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  async function onSubmit(values: FormValues) {
    setServerError(null);
    try {
      await acceptInvitation({ uid, token, ...values });
      setDone(true);
    } catch (err) {
      if (err instanceof ApiError) {
        const fieldMsg =
          fieldError(err.body, "temporary_password") ??
          fieldError(err.body, "new_password") ??
          fieldError(err.body, "confirm_password");
        setServerError(fieldMsg ?? err.messages[0] ?? "Could not set your password. The link may have expired — ask your administrator for a new invite.");
      } else {
        setServerError("An unexpected error occurred. Please try again.");
      }
    }
  }

  /* ── Loading / invalid-link states ── */
  if (!uid || !token) {
    return (
      <AuthCard eyebrow="Invitation" title="Invalid link" delay={100}>
        <p className="text-sm text-muted-foreground leading-relaxed">
          This invitation link is incomplete. Open the full link from your
          email, or ask your society administrator to send a new invite.
        </p>
        <Link href="/login" className="auth-submit mt-5 w-full inline-flex items-center justify-center gap-2 rounded-xl font-semibold text-sm py-3.5">
          Go to sign in <ArrowRight className="w-4 h-4" />
        </Link>
      </AuthCard>
    );
  }

  if (link.isLoading) {
    return (
      <AuthCard eyebrow="Invitation" title="Checking your link" delay={100}>
        <div className="flex flex-col gap-3">
          <Skeleton className="h-12 w-full rounded-xl" />
          <Skeleton className="h-12 w-full rounded-xl" />
          <Skeleton className="h-12 w-full rounded-xl" />
        </div>
      </AuthCard>
    );
  }

  if (link.isError || !link.data?.valid) {
    return (
      <AuthCard eyebrow="Invitation" title="Link expired" delay={100}>
        <div className="flex items-start gap-2.5 rounded-xl px-4 py-3 text-sm text-destructive" role="alert">
          <MailWarning className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            This invitation link is invalid or has expired (links work for 24
            hours and can only be used once). Ask your society administrator
            to send a new invite.
          </span>
        </div>
        <Link href="/login" className="auth-submit mt-5 w-full inline-flex items-center justify-center gap-2 rounded-xl font-semibold text-sm py-3.5">
          Go to sign in <ArrowRight className="w-4 h-4" />
        </Link>
      </AuthCard>
    );
  }

  if (done) {
    return (
      <SuccessCard
        icon={ShieldCheck}
        title="Password set"
        message={
          <>
            Your account{link.data.email ? ` for ${link.data.email}` : ""} is
            ready. Sign in with your email, password, and your society&apos;s
            code.
          </>
        }
        steps={[
          "Open the sign-in page",
          "Enter your email and new password",
          "Enter your society code (e.g. acada)",
        ]}
        ctaHref="/login"
      />
    );
  }

  return (
    <AuthCard
      eyebrow="Invitation"
      title="Set your password"
      subtitle={
        link.data.email
          ? `Finish setting up ${link.data.email}.`
          : "Finish setting up your account."
      }
      delay={100}
    >
      <form onSubmit={handleSubmit(onSubmit)} method="post" noValidate className="flex flex-col gap-4">
        {serverError && (
          <div className="auth-error flex items-start gap-2.5 rounded-xl px-4 py-3 text-sm text-destructive" role="alert">
            <span className="shrink-0 mt-0.5" aria-hidden>⚠</span>
            <span>{serverError}</span>
          </div>
        )}

        <AuthField
          label="Temporary password"
          error={errors.temporary_password?.message}
          hint="The password from your invitation email."
          required
        >
          <PasswordInput
            placeholder="Temporary password"
            autoComplete="current-password"
            error={!!errors.temporary_password}
            {...register("temporary_password")}
          />
        </AuthField>

        <AuthField label="New password" error={errors.new_password?.message} required>
          <PasswordInput
            placeholder="Choose a permanent password"
            autoComplete="new-password"
            error={!!errors.new_password}
            {...register("new_password")}
          />
        </AuthField>

        <AuthField label="Confirm new password" error={errors.confirm_password?.message} required>
          <PasswordInput
            placeholder="Repeat your new password"
            autoComplete="new-password"
            error={!!errors.confirm_password}
            {...register("confirm_password")}
          />
        </AuthField>

        <button
          type="submit"
          disabled={isSubmitting}
          className="auth-submit w-full flex items-center justify-center gap-2 rounded-xl font-semibold text-sm py-3.5 disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Setting password…
            </>
          ) : (
            <>
              Set password
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>

        <p className="auth-help text-center">
          Already set your password?{" "}
          <Link href="/login" className="font-semibold text-brand-primary hover:underline">
            Sign in
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}
