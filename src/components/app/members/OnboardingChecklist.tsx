"use client";

/**
 * OnboardingChecklist — society-admin setup progress.
 *
 * GET /platform/tenants/{id}/onboarding/ (the caller's own tenant). Hidden
 * once every step is done or when there is no tenant in the session.
 */

import Link from "next/link";
import { CheckCircle2, Circle, ArrowRight, Rocket } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useTenantOnboarding } from "@/hooks/useTenants";
import { Skeleton } from "@/components/ui/skeleton";

export function OnboardingChecklist() {
  const { tenant } = useAuth();
  const tenantId = tenant?.id ?? "";
  const onboarding = useTenantOnboarding(tenantId);

  const data = onboarding.data;
  if (!tenantId || !data || data.complete) return null;

  return (
    <div className="nm-raised rounded-2xl p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Rocket className="w-4 h-4 text-brand-primary" />
          <h2 className="text-sm font-bold text-foreground">
            Society setup
          </h2>
        </div>
        <span className="text-xs font-semibold text-muted-foreground">
          {data.completed}/{data.total} complete
        </span>
      </div>

      {onboarding.isLoading ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-6 w-full rounded-lg" />
          ))}
        </div>
      ) : (
        <ul className="flex flex-col gap-1.5">
          {data.steps.map((step) => (
            <li key={step.key} className="flex items-center gap-2 text-sm">
              {step.done ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              ) : (
                <Circle className="w-4 h-4 text-muted-foreground/50 shrink-0" />
              )}
              <span
                className={
                  step.done
                    ? "text-muted-foreground line-through"
                    : "text-foreground font-medium"
                }
              >
                {step.label}
              </span>
            </li>
          ))}
        </ul>
      )}

      <Link
        href="/admin/settings"
        className="inline-flex items-center gap-1 text-xs font-semibold text-brand-primary hover:underline"
      >
        Open society settings
        <ArrowRight className="w-3 h-3" />
      </Link>
    </div>
  );
}
