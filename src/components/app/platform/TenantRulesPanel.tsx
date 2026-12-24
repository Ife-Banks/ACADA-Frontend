"use client";

/**
 * TenantRulesPanel — versioned business-rule sets for a society.
 *
 * GET  /platform/tenants/{id}/rules/  → every version
 * POST /platform/tenants/{id}/rules/  → new version (backend archives the
 *                                       previously open-ended version)
 *
 * The backend stores rules as an arbitrary JSON object. The UI edits the
 * supported policy fields and preserves any additional stored keys.
 */

import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  CalendarDays,
  ChevronDown,
  ChevronRight,
  History,
  Pencil,
  Plus,
  Inbox,
  SlidersHorizontal,
} from "lucide-react";
import { toast } from "@/lib/action-feedback";
import { Skeleton } from "@/components/ui/skeleton";
import { NmSheet } from "@/components/app/shared/NmSheet";
import {
  NmField,
  NmInput,
  NmSelect,
  NmTextarea,
  NmErrorBanner,
} from "@/components/app/shared/NmField";
import { useTenantRules } from "@/hooks/useTenants";
import {
  createTenantRuleSet,
  updateActiveTenantRules,
} from "@/lib/api/tenants";
import { qk } from "@/lib/query-keys";
import { ApiError } from "@/lib/api/client";
import type { TenantRuleSet } from "@/lib/types";
import { localTodayIso } from "@/lib/utils";
import { RuleStatusBadge } from "./PlatformBadges";

function formatDate(value?: string | null) {
  if (!value) return "—";
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-NG", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

type RuleForm = {
  missedPaymentFlat: string;
  missedPaymentRatePercent: string;
  escalationThreshold: string;
  defaultInterestRate: string;
  defaultInterestMethod: "" | "flat" | "reducing";
  maxTermMonths: string;
  minDisposableIncomePercent: string;
  payslipReview: "" | "advisory" | "required";
};

const EMPTY_RULE_FORM: RuleForm = {
  missedPaymentFlat: "",
  missedPaymentRatePercent: "",
  escalationThreshold: "",
  defaultInterestRate: "",
  defaultInterestMethod: "",
  maxTermMonths: "",
  minDisposableIncomePercent: "",
  payslipReview: "",
};

function asObject(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown>
    : {};
}

function ruleFormFrom(rules: Record<string, unknown> | null | undefined): RuleForm {
  const penalty = asObject(rules?.penalty);
  const loan = asObject(rules?.loan);
  const rate = Number(penalty.missed_payment_rate ?? 0);
  const incomeRatio = Number(loan.min_disposable_income_ratio);
  const method = loan.default_interest_method;
  const review = loan.payslip_review;
  return {
    missedPaymentFlat: penalty.missed_payment_flat == null ? "" : String(penalty.missed_payment_flat),
    missedPaymentRatePercent: Number.isFinite(rate) && rate > 0 ? String(rate * 100) : "",
    escalationThreshold: loan.escalation_threshold == null ? "" : String(loan.escalation_threshold),
    defaultInterestRate: loan.default_interest_rate == null ? "" : String(loan.default_interest_rate),
    defaultInterestMethod: method === "flat" || method === "reducing"
      ? method
      : "",
    maxTermMonths: loan.max_term_months == null ? "" : String(loan.max_term_months),
    minDisposableIncomePercent:
      Number.isFinite(incomeRatio) && incomeRatio > 0
        ? String(Math.round(incomeRatio * 10000) / 100)
        : "",
    payslipReview: review === "advisory" || review === "required" ? review : "",
  };
}

function buildRules(form: RuleForm, current: Record<string, unknown> | null | undefined) {
  const rules = { ...asObject(current) };
  const penalty = { ...asObject(rules.penalty) };
  const loan = { ...asObject(rules.loan) };
  const setOptional = (target: Record<string, unknown>, key: string, value: string) => {
    if (!value.trim()) delete target[key];
    else target[key] = value.trim();
  };

  setOptional(penalty, "missed_payment_flat", form.missedPaymentFlat);
  setOptional(penalty, "missed_payment_rate", form.missedPaymentRatePercent
    ? String(Number(form.missedPaymentRatePercent) / 100)
    : "");
  setOptional(loan, "escalation_threshold", form.escalationThreshold);
  setOptional(loan, "default_interest_rate", form.defaultInterestRate);
  setOptional(loan, "max_term_months", form.maxTermMonths);
  setOptional(loan, "default_interest_method", form.defaultInterestMethod);
  setOptional(
    loan,
    "min_disposable_income_ratio",
    form.minDisposableIncomePercent
      ? String(Number(form.minDisposableIncomePercent) / 100)
      : ""
  );
  setOptional(loan, "payslip_review", form.payslipReview);

  if (Object.keys(penalty).length) rules.penalty = penalty;
  else delete rules.penalty;
  if (Object.keys(loan).length) rules.loan = loan;
  else delete rules.loan;
  return rules;
}

function formatMoney(value: unknown) {
  if (value == null || value === "") return "Not set";
  const amount = Number(value);
  return Number.isFinite(amount)
    ? new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 2 }).format(amount)
    : String(value);
}

function validateRuleForm(form: RuleForm) {
  const numericFields: Array<[string, string]> = [
    ["Flat missed-payment penalty", form.missedPaymentFlat],
    ["Percentage missed-payment penalty", form.missedPaymentRatePercent],
    ["Loan escalation threshold", form.escalationThreshold],
    ["Default loan interest rate", form.defaultInterestRate],
  ];
  for (const [label, value] of numericFields) {
    if (value.trim() && (!Number.isFinite(Number(value)) || Number(value) < 0)) {
      return `${label} must be a number greater than or equal to 0.`;
    }
  }
  if (form.maxTermMonths.trim() && (!/^\d+$/.test(form.maxTermMonths) || Number(form.maxTermMonths) < 1)) {
    return "Maximum loan term must be a whole number of at least 1 month.";
  }
  if (
    form.minDisposableIncomePercent.trim() &&
    (!Number.isFinite(Number(form.minDisposableIncomePercent)) ||
      Number(form.minDisposableIncomePercent) < 0 ||
      Number(form.minDisposableIncomePercent) > 100)
  ) {
    return "Minimum salary to keep must be a percentage between 0 and 100.";
  }
  return null;
}

interface RuleCardProps {
  rule: TenantRuleSet;
  expanded: boolean;
  onToggle: () => void;
}

function RuleCard({ rule, expanded, onToggle }: RuleCardProps) {
  const penalty = asObject(rule.rules?.penalty);
  const loan = asObject(rule.rules?.loan);

  return (
    <div className="nm-raised rounded-2xl overflow-hidden">
      <button
        type="button"
        onClick={onToggle}
        className="w-full p-4 flex items-start gap-3 text-left"
      >
        <div className="w-9 h-9 rounded-xl nm-inset flex items-center justify-center shrink-0">
          <History className="w-4 h-4 text-muted-foreground" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-bold text-foreground">
              Version {rule.version}
            </p>
            <RuleStatusBadge active={rule.is_active} />
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            {formatDate(rule.active_from)} →{" "}
            {rule.active_to ? formatDate(rule.active_to) : "present"}
          </p>
          {rule.notes && (
            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
              {rule.notes}
            </p>
          )}
        </div>
        <span className="text-muted-foreground shrink-0 mt-1">
          {expanded ? (
            <ChevronDown className="w-4 h-4" />
          ) : (
            <ChevronRight className="w-4 h-4" />
          )}
        </span>
      </button>

      {expanded && (
        <div
          className="px-4 pb-4"
          style={{ animation: "var(--animate-fade-up)" }}
        >
          <div className="rule-version-summary">
            <section>
              <h4>Missed contribution penalties</h4>
              <p>Flat amount: <strong>{formatMoney(penalty.missed_payment_flat)}</strong></p>
              <p>Percentage of amount due: <strong>{Number(penalty.missed_payment_rate ?? 0) * 100}%</strong></p>
            </section>
            <section>
              <h4>Loan policy</h4>
              <p>Escalate loans above: <strong>{formatMoney(loan.escalation_threshold)}</strong></p>
              <p>Default interest for new products: <strong>{loan.default_interest_rate == null ? "Rate not set" : `${loan.default_interest_rate}%`}{loan.default_interest_method == null ? "" : ` · ${loan.default_interest_method === "reducing" ? "Reducing balance" : "Flat"}`}</strong></p>
              <p>Society loan-term limit: <strong>{loan.max_term_months == null ? "Not set" : String(loan.max_term_months)}{loan.max_term_months == null ? "" : " months"}</strong></p>
              <p>Minimum salary to keep: <strong>{loan.min_disposable_income_ratio == null ? "33.33% (default)" : `${Math.round(Number(loan.min_disposable_income_ratio) * 10000) / 100}%`}</strong></p>
              <p>Payslip review: <strong>{loan.payslip_review === "required" ? "Required — all applications reviewed" : "Advisory"}</strong></p>
            </section>
          </div>
          <details className="rule-raw-details">
            <summary>View stored rule data</summary>
            <pre>{JSON.stringify(rule.rules ?? {}, null, 2)}</pre>
          </details>
          <p className="text-[10px] text-muted-foreground mt-2">
            Created {formatDate(rule.created_at.slice(0, 10))}
          </p>
        </div>
      )}
    </div>
  );
}

interface Props {
  tenantId: string;
}

export function TenantRulesPanel({ tenantId }: Props) {
  const rules = useTenantRules(tenantId);
  const queryClient = useQueryClient();

  const [createOpen, setCreateOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [activeFrom, setActiveFrom] = useState(localTodayIso());
  const [notes, setNotes] = useState("");
  const [ruleForm, setRuleForm] = useState<RuleForm>(EMPTY_RULE_FORM);
  const [dateError, setDateError] = useState<string | null>(null);
  const [rulesError, setRulesError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const sorted = useMemo(() => {
    return [...(rules.data ?? [])].sort((a, b) => b.version - a.version);
  }, [rules.data]);

  const activeRule = useMemo(
    () => sorted.find((r) => r.is_active) ?? null,
    [sorted]
  );

  const { mutate, isPending } = useMutation({
    mutationFn: (payload: {
      mode: "create" | "edit";
      active_from?: string;
      notes: string;
      rules: Record<string, unknown>;
    }) =>
      payload.mode === "edit"
        ? updateActiveTenantRules(tenantId, {
            notes: payload.notes,
            rules: payload.rules,
          })
        : createTenantRuleSet(tenantId, {
            active_from: payload.active_from as string,
            notes: payload.notes,
            rules: payload.rules,
          }),
    onSuccess: (saved) => {
      toast.success(
        editMode
          ? `Rule version ${saved.version} updated.`
          : `Rule version ${saved.version} published.`
      );
      queryClient.invalidateQueries({ queryKey: qk.tenants.rules(tenantId) });
      queryClient.invalidateQueries({ queryKey: qk.tenants.detail(tenantId) });
      closeEditor();
    },
    onError: (err) => {
      setServerError(
        err instanceof ApiError
          ? err.messages.join(" ")
          : "Could not publish the rule version. Please try again."
      );
    },
  });

  function openEditor(mode: "create" | "edit" = "create") {
    setEditMode(mode === "edit");
    setActiveFrom(localTodayIso());
    setNotes(mode === "edit" ? (activeRule?.notes ?? "") : "");
    setRuleForm(ruleFormFrom(activeRule?.rules));
    setDateError(null);
    setRulesError(null);
    setServerError(null);
    setCreateOpen(true);
  }

  function closeEditor() {
    setCreateOpen(false);
    setEditMode(false);
    setDateError(null);
    setRulesError(null);
    setServerError(null);
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setDateError(null);
    setRulesError(null);
    setServerError(null);

    if (!editMode) {
      if (!activeFrom) {
        setDateError("Choose the date this version takes effect.");
        return;
      }

      /*
       * The backend archives the current version as soon as a new version is
       * posted, even if the new one starts later. A future date would therefore
       * leave the society with no active rules until that date, so only allow
       * versions that take effect today or earlier.
       */
      if (activeFrom > localTodayIso()) {
        setDateError(
          "Choose today or an earlier date. Future-dated versions would archive the current rules immediately."
        );
        return;
      }
    }

    const validationError = validateRuleForm(ruleForm);
    if (validationError) {
      setRulesError(validationError);
      return;
    }

    mutate({
      mode: editMode ? "edit" : "create",
      active_from: activeFrom,
      notes: notes.trim(),
      rules: buildRules(ruleForm, activeRule?.rules),
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-foreground">Business rules</h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Versioned contribution, penalty and loan rules. Publishing a new
            version archives the current one.
          </p>
          {activeRule && (
            <p className="text-xs text-brand-primary font-semibold mt-1.5">
              Active: version {activeRule.version} · since{" "}
              {formatDate(activeRule.active_from)}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          {activeRule && (
            <button
              type="button"
              onClick={() => openEditor("edit")}
              className="nm-btn-ghost inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-muted/50 transition-colors duration-200"
            >
              <Pencil className="w-4 h-4" />
              Edit active
            </button>
          )}
          <button
            type="button"
            onClick={() => openEditor("create")}
            className="nm-btn-primary inline-flex items-center gap-2 rounded-xl bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-primary-hover transition-colors duration-200"
          >
            <Plus className="w-4 h-4" />
            New version
          </button>
        </div>
      </div>

      {rules.isError && (
        <NmErrorBanner message="Could not load rule versions. Try again." />
      )}

      {rules.isLoading ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-full rounded-2xl" />
          ))}
        </div>
      ) : sorted.length === 0 ? (
        <div className="nm-raised rounded-2xl flex flex-col items-center justify-center text-center py-14 gap-3">
          <div className="w-16 h-16 rounded-2xl nm-inset flex items-center justify-center">
            <Inbox className="w-8 h-8 text-muted-foreground/60" />
          </div>
          <div>
            <p className="text-sm font-bold text-foreground">No rule versions yet</p>
            <p className="text-xs text-muted-foreground mt-1 max-w-sm leading-relaxed">
              Publish the first version to define contribution amounts, penalty
              structures and loan thresholds.
            </p>
          </div>
          <button
            type="button"
            onClick={() => openEditor("create")}
            className="nm-chip rounded-xl px-3 py-2 text-xs font-semibold text-brand-primary"
          >
            Create version 1
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {sorted.map((rule) => (
            <RuleCard
              key={rule.id}
              rule={rule}
              expanded={expandedId === rule.id}
              onToggle={() =>
                setExpandedId((current) => (current === rule.id ? null : rule.id))
              }
            />
          ))}
        </div>
      )}

      <NmSheet
        className="platform-dialog platform-sheet rule-editor-sheet"
        open={createOpen}
        onClose={closeEditor}
        title={editMode ? "Edit active business rules" : `Publish business rules${activeRule ? ` · version ${activeRule.version + 1}` : " · version 1"}`}
        description={
          editMode
            ? "Changes apply to the current version. To keep a separate audit history, publish a new version instead."
            : "Publishing archives the current version and starts a new dated policy. Past decisions keep their original rule history."
        }
        width="sm:max-w-2xl"
        footer={
          <div className="rule-editor-footer flex gap-3">
            <button
              type="button"
              onClick={closeEditor}
              disabled={isPending}
              className="nm-btn-ghost flex-1 rounded-xl py-2.5 text-sm font-semibold text-foreground border border-border disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="rule-version-form"
              disabled={isPending}
              className="nm-btn-primary flex-1 flex items-center justify-center gap-2 rounded-xl bg-brand-primary py-2.5 text-sm font-semibold text-white hover:bg-brand-primary-hover transition-colors duration-200 disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
            >
              <SlidersHorizontal className="w-4 h-4" />
              {isPending
                ? editMode
                  ? "Saving…"
                  : "Publishing…"
                : editMode
                  ? "Save changes"
                  : "Publish business rules"}
            </button>
          </div>
        }
      >
        <form
          id="rule-version-form"
          onSubmit={handleSubmit}
          className="flex flex-col gap-4"
          noValidate
        >
          <div className="rule-editor-section">
            <div className="rule-editor-heading">
              <h3>Version details</h3>
              <p>Record when this policy starts and why it is changing.</p>
            </div>
            {!editMode && (
              <NmField label="Effective from" error={dateError ?? undefined} hint="Choose today or an earlier date. Future dates cannot be published." required>
                <NmInput icon={CalendarDays} type="date" max={localTodayIso()} value={activeFrom} onChange={(e) => setActiveFrom(e.target.value)} />
              </NmField>
            )}
            <NmField label="Change notes" hint="Optional — explain the board decision or policy change for future reference.">
              <NmTextarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. Board decision: new loans use reducing balance from January." />
            </NmField>
          </div>

          <div className="rule-publish-notice">
            <History aria-hidden="true" />
            <span>{editMode ? "Editing updates this version in place. Publish a new version when you need a dated change record." : `This will create version ${activeRule ? activeRule.version + 1 : 1}${activeRule ? ` and archive version ${activeRule.version}` : ""}.`}</span>
          </div>

          <div className="rule-editor-section">
            <div className="rule-editor-heading">
              <h3>Missed contribution penalties</h3>
              <p>Choose the charge applied when a member misses a contribution. A percentage above 0% takes priority over the flat amount.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <NmField label="Flat penalty (₦)" hint="Leave blank if you do not use a fixed penalty.">
                <NmInput type="number" min={0} step="0.01" placeholder="e.g. 500" value={ruleForm.missedPaymentFlat} onChange={(e) => setRuleForm((current) => ({ ...current, missedPaymentFlat: e.target.value }))} />
              </NmField>
              <NmField label="Percentage of amount due" hint="Enter 2 for 2%. Leave blank to use the flat penalty.">
                <NmInput type="number" min={0} step="0.01" placeholder="e.g. 2" value={ruleForm.missedPaymentRatePercent} onChange={(e) => setRuleForm((current) => ({ ...current, missedPaymentRatePercent: e.target.value }))} />
              </NmField>
            </div>
          </div>

          <div className="rule-editor-section">
            <div className="rule-editor-heading">
              <h3>Loan policy</h3>
              <p>These settings guide loan reviews and provide defaults when administrators create loan products. Product-specific settings can still be lower.</p>
            </div>
            <NmField label="Executive review threshold (₦)" hint="Loans above this amount must be reviewed by executives, even if a loan product allows automatic approval.">
              <NmInput type="number" min={0} step="0.01" placeholder="e.g. 100000" value={ruleForm.escalationThreshold} onChange={(e) => setRuleForm((current) => ({ ...current, escalationThreshold: e.target.value }))} />
            </NmField>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <NmField label="Default interest rate (%)" hint="Prefills the rate on new loan products. Leave blank to let the product define its own rate.">
                <NmInput type="number" min={0} step="0.01" placeholder="e.g. 5" value={ruleForm.defaultInterestRate} onChange={(e) => setRuleForm((current) => ({ ...current, defaultInterestRate: e.target.value }))} />
              </NmField>
              <NmField label="Default interest method" hint="Used as the starting selection for new loan products.">
                <NmSelect value={ruleForm.defaultInterestMethod} onChange={(e) => setRuleForm((current) => ({ ...current, defaultInterestMethod: e.target.value as RuleForm["defaultInterestMethod"] }))}>
                  <option value="">No default</option>
                  <option value="flat">Flat interest</option>
                  <option value="reducing">Reducing balance</option>
                </NmSelect>
              </NmField>
            </div>
            <NmField label="Maximum loan term (months)" hint="Society-wide ceiling. Loan products cannot allow a longer repayment period. Leave blank for no society-wide limit.">
              <NmInput type="number" min={1} step="1" placeholder="e.g. 36" value={ruleForm.maxTermMonths} onChange={(e) => setRuleForm((current) => ({ ...current, maxTermMonths: e.target.value }))} />
            </NmField>
            <NmField label="Minimum salary to keep (%)" hint="Affordability benchmark shown to loan reviewers: the member must keep at least this share of salary after loan deductions. Defaults to 33.33% (one third) when blank.">
              <NmInput type="number" min={0} max={100} step="0.01" placeholder="e.g. 33.33" value={ruleForm.minDisposableIncomePercent} onChange={(e) => setRuleForm((current) => ({ ...current, minDisposableIncomePercent: e.target.value }))} />
            </NmField>
            <NmField label="Payslip review" hint="Every loan application requires a payslip. 'Required' sends every application to executives so the payslip is always read; 'Advisory' lets small loans auto-approve with the payslip attached as evidence.">
              <NmSelect value={ruleForm.payslipReview} onChange={(e) => setRuleForm((current) => ({ ...current, payslipReview: e.target.value as RuleForm["payslipReview"] }))}>
                <option value="">Advisory (default)</option>
                <option value="advisory">Advisory — auto-approve still applies</option>
                <option value="required">Required — every application needs executive review</option>
              </NmSelect>
            </NmField>
          </div>

          {rulesError && <NmErrorBanner message={rulesError} />}
          <p className="text-xs text-muted-foreground leading-relaxed">Leave a field blank when the society has no rule for it. Existing settings outside this form are preserved.</p>

          {serverError && <NmErrorBanner message={serverError} />}
        </form>
      </NmSheet>
    </div>
  );
}
