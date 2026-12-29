"use client";

/**
 * MyLoanApplications — member-facing application history.
 *
 * GET /loans/applications/?scope=mine returns only the applications the
 * signed-in member submitted. (Without the scope the backend also returns
 * applications where the member is a guarantor — those live in the
 * GuaranteeRequests panel.) Each row opens a detail dialog with guarantor
 * confirmations and the approval trail.
 */

import { useState } from "react";
import { AlertCircle, ChevronRight, FileCheck2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { NmDialog } from "@/components/app/shared/NmDialog";
import { NmErrorBanner } from "@/components/app/shared/NmField";
import { useLoanApplication, useMyLoanApplications } from "@/hooks/useLoans";
import { ApiError } from "@/lib/api/client";
import type { LoanApplicationDetail } from "@/lib/types";
import { LoanApplicationStatusBadge, GuarantorStatusBadge } from "./LoanBadges";
import { PayslipButton } from "./PayslipButton";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 10;

const money = (v: string) => `₦${Number(v).toLocaleString("en-NG")}`;

const RULE_LABELS: Record<string, string> = {
  membership_duration: "Membership length",
  contribution_history: "Contribution history",
  shareholding: "Shareholding requirement",
  outstanding_loans: "Existing loan status",
  amount_limit: "Requested amount",
  guarantors: "Guarantor confirmations",
};

function explainFailedRule(rule: NonNullable<LoanApplicationDetail["rule_evaluation"]>["rules"][number]) {
  const details = rule.details;
  switch (rule.rule_name) {
    case "membership_duration": {
      const actual = Number(details.actual_months ?? 0);
      const required = Number(details.required_months ?? 0);
      return rule.message.toLowerCase().includes("no active membership")
        ? "We could not find an active membership for your account. Please contact your society administrator."
        : `Your membership is ${actual} month${actual === 1 ? "" : "s"} old. This product requires at least ${required} month${required === 1 ? "" : "s"} of membership.`;
    }
    case "contribution_history": {
      const paid = Number(details.confirmed_months ?? 0);
      const required = Number(details.required_months ?? 0);
      const minimumPaid = details.minimum_paid_periods == null ? null : Number(details.minimum_paid_periods);
      const percentage = details.minimum_paid_percentage == null ? null : Number(details.minimum_paid_percentage);
      const actualPercentage = details.paid_percentage == null ? null : Number(details.paid_percentage);
      const reasons = required > 0
        ? [`Your record has ${paid} consecutive fully paid contribution period${paid === 1 ? "" : "s"}; this product requires ${required}.`]
        : [];
      if (minimumPaid != null && paid < minimumPaid) reasons.push(`At least ${minimumPaid} paid period${minimumPaid === 1 ? "" : "s"} are also required.`);
      if (percentage != null && (actualPercentage ?? 0) < percentage) reasons.push(actualPercentage == null ? `There are no contribution periods available to check the ${percentage}% payment requirement.` : `Your paid contribution rate is ${actualPercentage.toFixed(0)}%; this product requires ${percentage}%.`);
      return reasons.join(" ");
    }
    case "shareholding":
      return `You have paid for ${Number(details.paid_units ?? 0)} share unit${Number(details.paid_units ?? 0) === 1 ? "" : "s"}; this product requires ${Number(details.required_units ?? 0)}.`;
    case "outstanding_loans":
      return "A defaulted loan is still recorded on your account. Please contact your society administrator to discuss resolving it.";
    case "amount_limit": {
      const requested = Number(details.requested ?? 0);
      const minimum = details.minimum == null ? null : Number(details.minimum);
      const maximum = Number(details.max_borrowable ?? 0);
      if (minimum != null && requested < minimum) return `The amount you requested is below this product’s minimum of ${money(String(minimum))}.`;
      return `The amount you requested (${money(String(requested))}) is above your current borrowing limit of ${money(String(maximum))}. Try a lower amount or ask your society administrator how the limit is calculated.`;
    }
    case "guarantors": {
      const required = Number(details.required_count ?? 0);
      const confirmed = Number(details.valid_count ?? details.confirmed_count ?? 0);
      const declined = Number(details.declined_count ?? 0);
      return declined > 0
        ? `${declined} guarantor${declined === 1 ? "" : "s"} declined. You need ${required} eligible guarantor confirmation${required === 1 ? "" : "s"}; ${confirmed} currently count${confirmed === 1 ? "s" : ""}.`
        : `${confirmed} of the ${required} required guarantor${required === 1 ? "" : "s"} confirmed. The required number had not confirmed when the application was reviewed.`;
    }
    default:
      return rule.message.replace(/^[✓✗]\s*/, "");
  }
}

function formatDate(value?: string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/* ─── Detail dialog ─────────────────────────────────────────────── */

function ApplicationDetailDialog({
  applicationId,
  onClose,
}: {
  applicationId: string | null;
  onClose: () => void;
}) {
  const { data, isLoading, isError } = useLoanApplication(applicationId ?? "");

  return (
    <NmDialog
      open={!!applicationId}
      onClose={onClose}
      title="Application details"
      description="Track the status and guarantor confirmations for this application."
      confirmLabel="Close"
      onConfirm={onClose}
    >
      {isError ? (
        <NmErrorBanner message="Could not load this application. It may have been removed, or you no longer have access." />
      ) : isLoading || !data ? (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-16 w-full rounded-xl" />
          <Skeleton className="h-24 w-full rounded-xl" />
          <Skeleton className="h-20 w-full rounded-xl" />
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-muted-foreground">
                {data.product.name}
              </p>
              <p className="text-lg font-bold text-foreground">
                {money(data.amount_requested)}
              </p>
            </div>
            <LoanApplicationStatusBadge status={data.status} />
          </div>

          <div className="nm-inset rounded-xl p-3 flex flex-col gap-2">
            {[
              { label: "Term", value: `${data.term_months} months` },
              { label: "Purpose", value: data.purpose || "—" },
              {
                label: "Submitted",
                value: formatDate(data.submitted_at ?? data.created_at),
              },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between gap-3">
                <span className="text-xs text-muted-foreground shrink-0">
                  {label}
                </span>
                <span className="text-xs font-semibold text-foreground text-right">
                  {value}
                </span>
              </div>
            ))}
          </div>

          {data.has_payslip && (
            <div className="flex items-center justify-between gap-3 rounded-xl nm-raised px-3 py-2.5">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-foreground">Payslip</p>
                <p className="text-[10px] text-muted-foreground">
                  The document you submitted with this application.
                </p>
              </div>
              <PayslipButton applicationId={data.id} />
            </div>
          )}

          {data.status === "rejected" && (
            <section className="rounded-2xl border border-destructive/20 bg-destructive/5 p-4" aria-labelledby="loan-rejection-heading">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                  <AlertCircle className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <h3 id="loan-rejection-heading" className="text-sm font-semibold text-foreground">Why this application was declined</h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">The application did not meet the following requirement{data.rule_evaluation?.rules.filter((rule) => !rule.passed).length === 1 ? "" : "s"} at the time it was reviewed.</p>
                </div>
              </div>
              {data.rule_evaluation && !data.rule_evaluation.eligible && data.rejection_reason === data.rule_evaluation.message ? (
                <ul className="mt-3 space-y-2" aria-label="Requirements not met">
                  {data.rule_evaluation.rules.filter((rule) => !rule.passed).map((rule) => (
                    <li key={rule.rule_name} className="rounded-xl bg-surface px-3 py-2.5">
                      <p className="text-xs font-semibold text-foreground">{RULE_LABELS[rule.rule_name] ?? rule.rule_name.replace(/_/g, " ")}</p>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{explainFailedRule(rule)}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 rounded-xl bg-surface px-3 py-2.5 text-xs leading-relaxed text-foreground">
                  {data.rejection_reason || "The application was declined. Please contact your society administrator for the reason and next steps."}
                </p>
              )}
              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">If you believe this information is incorrect, or need help understanding what to do next, contact your society administrator.</p>
            </section>
          )}

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">
              Guarantors
            </p>
            {data.guarantors.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                No guarantors recorded yet.
              </p>
            ) : (
              <div className="flex flex-col gap-2">
                {data.guarantors.map((g) => (
                  <div
                    key={g.id}
                    className="flex items-center justify-between gap-3 rounded-xl nm-raised px-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-foreground truncate">
                        {g.guarantor_name}
                      </p>
                      <p className="text-[10px] text-muted-foreground truncate">
                        {g.guarantor_email}
                      </p>
                    </div>
                    <GuarantorStatusBadge status={g.status} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {data.approval_steps.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">
                Approval trail
              </p>
              <div className="flex flex-col gap-2">
                {data.approval_steps.map((step) => (
                  <div
                    key={step.id}
                    className={cn(
                      "flex items-center justify-between gap-3 rounded-xl nm-raised px-3 py-2.5",
                      step.decision === "reject" && "border-l-2 border-destructive"
                    )}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-foreground truncate">
                        {step.actor_name} ·{" "}
                        <span className="capitalize">{step.decision}</span>
                      </p>
                      {step.comments && (
                        <p className="text-[10px] text-muted-foreground truncate">
                          {step.comments}
                        </p>
                      )}
                    </div>
                    <span className="text-[10px] text-muted-foreground whitespace-nowrap">
                      {formatDate(step.decided_at)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </NmDialog>
  );
}

/* ─── Explorer ──────────────────────────────────────────────────── */

export function MyLoanApplications() {
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<string | null>(null);
  const { data, isLoading, isError, error, refetch } = useMyLoanApplications(
    page,
    PAGE_SIZE
  );

  const rows = data?.results ?? [];
  const total = data?.count ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const from = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const to = Math.min(page * PAGE_SIZE, total);

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-16 w-full rounded-2xl" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="nm-raised-lg bg-surface rounded-3xl p-5 text-center py-14 flex flex-col items-center gap-3">
        <p className="text-muted-foreground text-sm">
          {error instanceof ApiError
            ? error.messages[0]
            : "Could not load your applications."}
        </p>
        <button
          type="button"
          onClick={() => refetch()}
          className="text-sm font-semibold text-brand-primary hover:underline"
        >
          Try again
        </button>
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <div className="nm-raised-lg bg-surface rounded-3xl p-5 text-center py-16 flex flex-col items-center gap-3">
        <div className="nm-inset rounded-2xl w-14 h-14 flex items-center justify-center">
          <FileCheck2 className="w-6 h-6 text-muted-foreground" />
        </div>
        <p className="text-foreground font-semibold text-sm">
          No applications yet
        </p>
        <p className="text-muted-foreground text-sm max-w-sm leading-relaxed">
          Applications you submit will appear here while they move through
          guarantor confirmation and approval.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="nm-raised-lg rounded-3xl overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[30%]">Product</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Submitted</TableHead>
              <TableHead className="text-right">Details</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((app) => (
              <TableRow key={app.id}>
                <TableCell>
                  <p className="text-sm font-semibold text-foreground truncate">
                    {app.product_name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {app.term_months} months
                  </p>
                </TableCell>
                <TableCell className="text-right text-sm font-semibold text-foreground whitespace-nowrap tabular-nums">
                  {money(app.amount_requested)}
                </TableCell>
                <TableCell>
                  <LoanApplicationStatusBadge status={app.status} />
                </TableCell>
                <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                  {formatDate(app.submitted_at ?? app.created_at)}
                </TableCell>
                <TableCell className="text-right">
                  <button
                    type="button"
                    onClick={() => setSelected(app.id)}
                    className="nm-chip inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold text-brand-primary"
                  >
                    View
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <p className="text-muted-foreground">
            Showing {from}–{to} of {total}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="px-3 py-1.5 rounded-lg nm-raised text-xs font-semibold disabled:opacity-40"
            >
              Prev
            </button>
            <span className="text-xs text-muted-foreground">
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-1.5 rounded-lg nm-raised text-xs font-semibold disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}

      <ApplicationDetailDialog
        applicationId={selected}
        onClose={() => setSelected(null)}
      />
    </div>
  );
}
