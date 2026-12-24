"use client";

/**
 * OnboardingWizard — guided society setup at /admin/onboarding.
 *
 * Driven by GET /platform/tenants/{id}/onboarding/. Required steps must be
 * done before `complete` flips; optional steps (share product, loan product,
 * payroll data) are recommended but never block. Each step opens the real
 * configuration dialog so nothing is duplicated — the admin is walked
 * through the same screens they'd find in the portals, in the right order.
 */

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight,
  BellOff,
  BookOpen,
  CheckCircle2,
  Circle,
  CircleDashed,
  Download,
  FileSpreadsheet,
  Landmark,
  Loader2,
  Palette,
  PiggyBank,
  RefreshCw,
  Rocket,
  Users,
  Wallet,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useAllMembers } from "@/hooks/useMembers";
import {
  useSnoozeTenantOnboarding,
  useTenantOnboarding,
} from "@/hooks/useTenants";
import { qk } from "@/lib/query-keys";
import { Skeleton } from "@/components/ui/skeleton";
import { ImportMembersDialog } from "@/components/app/members/ImportMembersDialog";
import { PlanDialog } from "@/components/app/contributions/PlanDialog";
import { CreateCycleDialog } from "@/components/app/contributions/CreateCycleDialog";
import { CreateLoanProductDialog } from "@/components/app/loans/CreateLoanProductDialog";
import { ShareProductDialog } from "@/components/app/contributions/ShareProductDialog";
import type { TenantOnboardingStep } from "@/lib/types";

type DialogKind = "memberImport" | "executiveImport" | "plan" | "share" | "loan" | "cycle" | null;
type StepAction = "import" | "plan" | "share" | "loan" | "cycle" | "link";

interface StepMeta {
  title: string;
  description: string;
  icon: React.ElementType;
}

/** Static copy for steps that aren't a single backend key. */
const STATIC_STEPS: Record<string, StepMeta> = {
  welcome: {
    title: "Welcome — let's set up your society",
    description:
      "This wizard walks you through everything a cooperative needs before it can collect contributions and offer loans. Each step opens the real setup screen — you can leave and come back anytime.",
    icon: Rocket,
  },
  profile: {
    title: "Society profile & financial settings",
    description:
      "Check the branding members will see, plus currency, timezone and financial-year settings that contributions and schedules rely on.",
    icon: Palette,
  },
};

/** Per-key copy and the action each wizard step performs. */
const STEP_META: Record<string, StepMeta & { action?: StepAction }> = {
  rules_configured: {
    title: "Business rules & loan affordability",
    description:
      "Default penalty and loan rules were seeded for you. Review them — and set your affordability benchmark: the minimum share of salary a member must keep after loan deductions (one third by default), plus whether every application needs an executive to read the payslip before approval.",
    icon: BookOpen,
    action: "link",
  },
  members_imported: {
    title: "Import your members",
    description:
      "Upload a CSV of members — each gets an email invite with a temporary password. You can also add them one at a time from the Members page.",
    icon: Users,
    action: "import",
  },
  executives_invited: {
    title: "Invite your executive team",
    description:
      "Upload a CSV with email, first_name and last_name for each officer. Add role_code to assign EXECUTIVE or COMMITTEE_MEMBER; use the template below for an example.",
    icon: Users,
    action: "import",
  },
  contribution_plan: {
    title: "Set up your savings plan",
    description:
      "The monthly amount every member contributes. Cycles generate an entry per member from the default plan.",
    icon: PiggyBank,
    action: "plan",
  },
  share_product: {
    title: "Share capital product",
    description:
      "Optional — let members buy shares at a fixed price. Share capital is separate from savings and earns dividends.",
    icon: Wallet,
    action: "share",
  },
  loan_product: {
    title: "Loan product",
    description:
      "Optional — define what members can borrow: amounts, interest, terms, guarantors and eligibility.",
    icon: Landmark,
    action: "loan",
  },
  member_profiles_complete: {
    title: "Member payroll data",
    description:
      "Add a payroll number to each active member profile so deduction schedules can identify them. Choose a member below to open their payroll details directly.",
    icon: FileSpreadsheet,
    action: "link",
  },
  first_cycle: {
    title: "Open your first contribution cycle",
    description:
      "Once members and a plan exist, open a cycle — the system generates a contribution entry for every active member.",
    icon: RefreshCw,
    action: "cycle",
  },
};

export function OnboardingWizard() {
  const { tenant } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const tenantId = tenant?.id ?? "";
  const onboarding = useTenantOnboarding(tenantId);
  const snooze = useSnoozeTenantOnboarding(tenantId);
  const [dialog, setDialog] = useState<DialogKind>(null);

  const data = onboarding.data;

  function refreshOnboarding() {
    queryClient.invalidateQueries({
      queryKey: qk.tenants.onboarding(tenantId),
    });
  }

  function closeDialog() {
    setDialog(null);
    refreshOnboarding();
  }

  function handleSnooze() {
    snooze.mutate(undefined, {
      onSuccess: () => router.push("/admin/members"),
    });
  }

  if (!tenantId) {
    return (
      <div className="text-center py-14 text-sm text-muted-foreground">
        No society attached to your account.
      </div>
    );
  }

  if (onboarding.isLoading || !data) {
    return (
      <div className="flex flex-col gap-4 max-w-3xl">
        <Skeleton className="h-8 w-64 rounded-lg" />
        <Skeleton className="h-4 w-96 rounded-lg" />
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-24 w-full rounded-2xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="onboarding-wizard flex flex-col gap-6 max-w-3xl">
      {/* Header */}
      <header className="onboarding-header">
        <div className="onboarding-heading-copy">
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-primary">
            Society setup
          </p>
          <h1 className="text-2xl font-bold text-foreground mt-1">
            Welcome, {tenant?.name}
          </h1>
        </div>
        <div className="onboarding-header-actions">
          <button
            type="button"
            onClick={handleSnooze}
            disabled={snooze.isPending}
            className="onboarding-action-button nm-btn-ghost rounded-xl px-4 py-2 text-sm font-semibold flex items-center gap-1.5 border disabled:opacity-50"
          >
            {snooze.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <BellOff className="w-4 h-4" />
            )}
            Remind me later
          </button>
          <Link
            href="/admin/members"
            className="onboarding-action-button nm-btn-ghost rounded-xl px-4 py-2 text-sm font-semibold flex items-center gap-1.5 border"
          >
            Exit setup
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </header>

      {/* Progress remains visible as the long checklist scrolls. */}
      <div className="onboarding-progress">
        <div className="onboarding-progress-copy">
          <p>{data.completed}/{data.total} steps complete</p>
          {data.onboarding_state !== "active" && (
            <span>Status: {data.onboarding_state}</span>
          )}
        </div>
        <div
          className="onboarding-progress-track"
          role="progressbar"
          aria-label="Society setup progress"
          aria-valuemin={0}
          aria-valuemax={Math.max(data.total, 1)}
          aria-valuenow={data.completed}
          aria-valuetext={`${data.completed} of ${data.total} steps complete`}
        >
          <div
            className="onboarding-progress-fill bg-brand-primary transition-all duration-500"
            style={{
              width: `${data.total ? (data.completed / data.total) * 100 : 0}%`,
            }}
          />
        </div>
      </div>

      {/* Step list */}
      <ol className="flex flex-col gap-3">
        {/* Static intro steps */}
        {(["welcome", "profile"] as const).map((key) => (
          <li key={key}>
            <StaticStepCard meta={STATIC_STEPS[key]} />
          </li>
        ))}

        {data.steps.map((step) => {
          const meta = STEP_META[step.key];
          if (!meta) return null;
          return (
            <li key={step.key}>
              <WizardStepCard
                step={step}
                meta={meta}
                onAction={() => {
                  if (step.key === "executives_invited") setDialog("executiveImport");
                  else if (step.key === "members_imported") setDialog("memberImport");
                  else if (meta.action && meta.action !== "link" && meta.action !== "import") setDialog(meta.action);
                }}
              />
            </li>
          );
        })}

        {/* Completion */}
        <li>
          <CompletionCard complete={data.complete} />
        </li>
      </ol>

      {/* Reused setup dialogs */}
      <ImportMembersDialog
        open={dialog === "memberImport" || dialog === "executiveImport"}
        purpose={dialog === "executiveImport" ? "executives" : "members"}
        onClose={closeDialog}
      />
      <PlanDialog open={dialog === "plan"} onClose={closeDialog} defaultOnCreate />
      <ShareProductDialog open={dialog === "share"} onClose={closeDialog} />
      <CreateLoanProductDialog
        open={dialog === "loan"}
        onClose={closeDialog}
      />
      <CreateCycleDialog open={dialog === "cycle"} onClose={closeDialog} />
    </div>
  );
}

/* ─── Step cards ─────────────────────────────────────────────────── */

function StatusIcon({ step }: { step?: TenantOnboardingStep }) {
  if (!step) return <Circle className="w-5 h-5 text-muted-foreground/40" />;
  if (step.done) return <CheckCircle2 className="w-5 h-5 text-emerald-500" />;
  return step.optional ? (
    <CircleDashed className="w-5 h-5 text-amber-500" />
  ) : (
    <Circle className="w-5 h-5 text-brand-primary" />
  );
}

function WizardStepCard({
  step,
  meta,
  onAction,
}: {
  step: TenantOnboardingStep;
  meta: StepMeta & { action?: StepAction };
  onAction: () => void;
}) {
  const Icon = meta.icon;
  const actionable =
    meta.action && meta.action !== "link" && (!step.done || meta.action === "import");
  const actionLabel = step.key === "executives_invited"
    ? step.done ? "Invite more officers" : "Import executive team"
    : step.key === "members_imported"
      ? step.done ? "Add more members" : "Import members"
      : step.key === "contribution_plan"
        ? step.done ? "Add another plan" : "Create contribution plan"
        : step.key === "share_product"
          ? step.done ? "Add another product" : "Create share product"
          : step.key === "loan_product"
            ? step.done ? "Add another product" : "Create loan product"
            : step.done ? "Add more" : "Set up";

  return (
    <div className="onboarding-step-card nm-raised rounded-2xl p-5 flex items-start gap-4">
      <div className="shrink-0 mt-0.5">
        <StatusIcon step={step} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="onboarding-step-heading">
          <div className="onboarding-step-title">
            <Icon className="w-4 h-4 text-brand-primary" />
            <h3 className="text-sm font-bold text-foreground">{meta.title}</h3>
          </div>
          {(step.optional || step.done) && (
            <div className="onboarding-step-badges">
              {step.optional && (
                <span className="onboarding-step-badge is-optional">Optional</span>
              )}
              {step.done && (
                <span className="onboarding-step-badge is-done">Done</span>
              )}
            </div>
          )}
        </div>
        <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
          {meta.description}
        </p>
        {step.key === "executives_invited" && (
          <div className="onboarding-executive-guide">
            <p><strong>Required columns:</strong> <code>email, first_name, last_name</code></p>
            <p><strong>Officer roles:</strong> <code>EXECUTIVE</code> manages cycles, schedules, loan approvals and the financial ledger. <code>COMMITTEE_MEMBER</code> has read-only access to financials and loan applications.</p>
            <a href="/executive-team-template.csv" download>
              <Download aria-hidden="true" /> Download example CSV
            </a>
          </div>
        )}
        {step.detail && (
          <p className="text-xs font-semibold text-foreground mt-1.5">
            {step.detail}
          </p>
        )}
        <div className="flex items-center gap-3 mt-3 flex-wrap">
          {actionable && (
            <button
              type="button"
              onClick={onAction}
              className="nm-btn-primary rounded-xl px-4 py-2 text-sm font-semibold text-white"
            >
              {actionLabel}
            </button>
          )}
          {step.key === "rules_configured" && (
            <Link
              href="/admin/settings?tab=rules"
              className="text-xs font-semibold text-brand-primary hover:underline inline-flex items-center gap-1"
            >
              Review rules &amp; affordability <ArrowRight className="w-3 h-3" />
            </Link>
          )}
          {step.key === "member_profiles_complete" && (
            <MemberPayrollSetupAction step={step} />
          )}
          {(step.key === "members_imported" || step.key === "executives_invited") && (
            <Link
              href="/admin/members"
              className="text-xs font-semibold text-muted-foreground hover:underline inline-flex items-center gap-1"
            >
              Or add individually <ArrowRight className="w-3 h-3" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

function MemberPayrollSetupAction({ step }: { step: TenantOnboardingStep }) {
  const members = useAllMembers();
  const payrollMembers = (members.data ?? []).filter(
    (member) =>
      member.membership_status === "active" &&
      member.role.code !== "SOCIETY_ADMIN" &&
      !member.profile?.payroll_no?.trim()
  );

  if (members.isLoading) {
    return <p className="onboarding-payroll-summary">Checking member payroll profiles…</p>;
  }

  if (members.isError) {
    return (
      <div className="onboarding-payroll-action">
        <p>Could not load member profiles. Open the members list and try again.</p>
        <Link href="/admin/members" className="onboarding-payroll-link">
          Open members <ArrowRight aria-hidden="true" />
        </Link>
      </div>
    );
  }

  if (payrollMembers.length === 0) {
    return (
      <div className="onboarding-payroll-action">
        <p>
          {step.done
            ? "Every active member has a payroll number. You can review or update any profile."
            : "No active non-admin members are available yet. Add or approve members first."}
        </p>
        <Link href="/admin/members" className="onboarding-payroll-link">
          {step.done ? "Review members" : "Open members"}
          <ArrowRight aria-hidden="true" />
        </Link>
      </div>
    );
  }

  return (
    <div className="onboarding-payroll-action">
      <p>
        <strong>{payrollMembers.length}</strong>{" "}
        {payrollMembers.length === 1 ? "active member needs" : "active members need"} a payroll number.
      </p>
      <ul className="onboarding-payroll-list" aria-label="Members missing payroll numbers">
        {payrollMembers.map((member) => (
          <li key={member.id}>
            <Link href={`/admin/members/${member.id}?edit=payroll`}>
              <span className="onboarding-payroll-member-copy">
                <strong>{member.user.full_name}</strong>
                <small>{member.user.email}</small>
              </span>
              <span className="onboarding-payroll-edit">
                Add payroll number <ArrowRight aria-hidden="true" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function StaticStepCard({ meta }: { meta: StepMeta }) {
  const Icon = meta.icon;
  return (
    <div className="onboarding-step-card nm-raised rounded-2xl p-5 flex items-start gap-4">
      <div className="shrink-0 mt-0.5">
        <Circle className="w-5 h-5 text-muted-foreground/40" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="onboarding-step-title">
          <Icon className="w-4 h-4 text-brand-primary" />
          <h3 className="text-sm font-bold text-foreground">{meta.title}</h3>
        </div>
        <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
          {meta.description}
        </p>
        <div className="flex items-center gap-4 mt-3 flex-wrap">
          <Link
            href="/admin/settings?tab=branding"
            className="text-xs font-semibold text-brand-primary hover:underline inline-flex items-center gap-1"
          >
            Branding <ArrowRight className="w-3 h-3" />
          </Link>
          <Link
            href="/admin/settings?tab=settings"
            className="text-xs font-semibold text-brand-primary hover:underline inline-flex items-center gap-1"
          >
            Financial settings <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>
    </div>
  );
}

function CompletionCard({ complete }: { complete: boolean }) {
  if (!complete) {
    return (
      <div className="rounded-2xl border border-dashed border-border p-5 text-sm text-muted-foreground text-center">
        Finish the required steps above — your society goes live once the first
        contribution cycle is open.
      </div>
    );
  }
  return (
    <div className="nm-raised rounded-2xl p-6 flex flex-col items-center gap-3 text-center">
      <CheckCircle2 className="w-10 h-10 text-emerald-500" />
      <h3 className="text-lg font-bold text-foreground">
        Your society is set up
      </h3>
      <p className="text-sm text-muted-foreground max-w-md">
        Members, plans, products and rules are in place. Head to the dashboard
        to start running contribution cycles.
      </p>
      <Link
        href="/executive/dashboard"
        className="nm-btn-primary rounded-xl px-6 py-2.5 text-sm font-semibold text-white inline-flex items-center gap-2 mt-1"
      >
        Go to dashboard
        <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  );
}
