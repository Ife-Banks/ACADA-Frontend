/**
 * Loan domain types — products, applications, guarantors, approvals, active loans.
 */

export type LoanApplicationStatus =
  | "draft"
  | "submitted"
  | "guarantor_pending"
  | "evaluating"
  | "approved"
  | "rejected"
  | "escalated"
  | "cancelled"
  | "disbursed";

export type LoanStatus = "active" | "repaying" | "closed" | "defaulted";
export type GuarantorStatus = "pending" | "confirmed" | "declined";
export type RepaymentStatus = "scheduled" | "paid" | "partial" | "overdue" | "waived";

/**
 * The basis a loan's interest is charged on.
 *
 * `flat` — simple interest on the original principal for the whole term;
 * every instalment is identical.
 * `reducing` — interest on the falling balance (amortised); instalments are
 * level in total but the interest inside each one shrinks over time.
 */
export type InterestMethod = "flat" | "reducing";

/** How often the interest rate is applied. */
export type RatePeriod = "annual" | "monthly" | "term";

/** What base the loan eligibility calculation uses. */
export type ContributionBase = "all_time" | "lookback";

export const INTEREST_METHODS: {
  value: InterestMethod;
  label: string;
  hint: string;
}[] = [
  {
    value: "flat",
    label: "Flat (simple) interest",
    hint: "Interest is charged on the original amount for the whole term. Every instalment is the same.",
  },
  {
    value: "reducing",
    label: "Reducing balance (amortised)",
    hint: "Interest is charged on what is still owed, so it falls as you repay. Instalments stay level.",
  },
];

export const RATE_PERIODS: {
  value: RatePeriod;
  label: string;
  hint: string;
}[] = [
  {
    value: "annual",
    label: "Annual rate",
    hint: "Interest rate is per annum (e.g., 5% per year)",
  },
  {
    value: "monthly",
    label: "Monthly rate",
    hint: "Interest rate is per month (e.g., 0.5% per month)",
  },
  {
    value: "term",
    label: "Per loan term",
    hint: "Interest rate applies to the entire loan term (e.g., 5% for the whole loan)",
  },
];

export const CONTRIBUTION_BASES: {
  value: ContributionBase;
  label: string;
  hint: string;
}[] = [
  {
    value: "all_time",
    label: "All-time contributions",
    hint: "Use all confirmed contributions for eligibility calculation",
  },
  {
    value: "lookback",
    label: "Look-back period",
    hint: "Use only contributions from the last N months",
  },
];

export interface LoanProduct {
  id: string;
  name: string;
  description: string;
  min_membership_months: number;
  min_contribution_months: number;
  guarantor_required_count: number;
  // Amount rules
  min_amount: string | null;
  max_amount: string | null;
  max_multiplier: string;
  // Interest and terms
  interest_rate: string;
  interest_method: InterestMethod;
  rate_period: RatePeriod;
  contribution_base: ContributionBase;
  contribution_lookback_months: number | null;
  minimum_contribution_count: number | null;
  minimum_contribution_percentage: string | null;
  required_share_units: number;
  max_term_months: number;
  min_term_months: number;
  // Approval rules
  auto_approval_threshold: string;
  is_active: boolean;
  version: number;
  previous_version: string | null;
  created_at: string;
}

export interface LoanGuarantor {
  id: string;
  guarantor_member: string;
  guarantor_name: string;
  guarantor_email: string;
  status: GuarantorStatus;
  confirmed_at: string | null;
  decline_reason: string;
}

export interface LoanApprovalStep {
  id: string;
  actor_user: string;
  actor_name: string;
  actor_role_code: string;
  decision: "approve" | "reject" | "abstain";
  comments: string;
  decided_at: string;
}

/** Single rule result from the eligibility engine */
export interface RuleResult {
  rule_name: string;
  passed: boolean;
  message: string;
  details: Record<string, unknown>;
}

/** Full eligibility evaluation — returned inside the application and from /eligibility/ */
export interface RuleEvaluation {
  eligible: boolean;
  max_borrowable: string;
  approval_mode: "auto" | "manual";
  /** Amount above which executive approval is required (null if not resolved). */
  approval_threshold: string | null;
  message: string;
  blocked_on_guarantors: boolean;
  rules: RuleResult[];
  /** Present when the check was made with both an amount and a term. */
  quote?: RepaymentQuote;
}

/** One instalment of a priced loan */
export interface QuoteInstallment {
  installment_no: number;
  principal_component: string;
  interest_component: string;
  amount_due: string;
}

/**
 * What a loan will actually cost — the same calculation the backend uses
 * to write the contract, so the figure a member sees before applying is the
 * figure they will be charged.
 */
export interface RepaymentQuote {
  principal: string;
  annual_rate: string;
  /** The configured interest rate as entered (may differ from annual_rate if rate_period is not annual) */
  interest_rate: string;
  /** How often the configured rate applies */
  rate_period: RatePeriod;
  term_months: number;
  interest_method: InterestMethod;
  interest_method_label: string;
  total_interest: string;
  total_repayable: string;
  monthly_installment: string;
  schedule: QuoteInstallment[];
}

/** Terms snapshot stored on loan applications */
export interface LoanTermsSnapshot {
  product_id: string;
  product_version: number;
  name: string;
  min_membership_months: number;
  min_contribution_months: number;
  guarantor_required_count: number;
  min_amount: string | null;
  max_amount: string | null;
  max_multiplier: string;
  interest_rate: string;
  rate_period: RatePeriod;
  interest_method: InterestMethod;
  min_term_months: number;
  max_term_months: number;
  required_share_units: number;
  contribution_base: ContributionBase;
  contribution_lookback_months: number | null;
}

/** Calculation snapshot stored on approved loans */
export interface LoanCalculationSnapshot {
  principal: string;
  annual_rate: string;
  interest_rate: string;
  rate_period: RatePeriod;
  term_months: number;
  interest_method: InterestMethod;
  total_interest: string;
  total_repayable: string;
  monthly_installment: string;
  schedule: QuoteInstallment[];
  qualifying_contribution_base?: string;
  qualifying_contribution_amount?: string;
  max_multiplier?: string;
}

export interface LoanApplicationSummary {
  id: string;
  member_profile: string;
  member_name: string;
  loan_product: string;
  product_name: string;
  amount_requested: string;
  term_months: number;
  status: LoanApplicationStatus;
  submitted_at: string | null;
  created_at: string;
}

export interface LoanApplicationDetail {
  id: string;
  member_profile: string;
  member_name: string;
  product: LoanProduct;
  amount_requested: string;
  purpose: string;
  term_months: number;
  status: LoanApplicationStatus;
  rule_evaluation: RuleEvaluation | null;
  evaluated_at: string | null;
  rejection_reason: string;
  terms_snapshot: LoanTermsSnapshot | null;
  submitted_at: string | null;
  guarantors: LoanGuarantor[];
  approval_steps: LoanApprovalStep[];
  has_payslip: boolean;
  /** Authenticated endpoint path — fetch with the access token, not a plain link. */
  payslip_url: string | null;
  /** Society's minimum retained-salary ratio (e.g. "0.3333" = one third). */
  affordability_benchmark: string | null;
  created_at: string;
}

/**
 * Restricted view of a loan application as seen by a named guarantor.
 *
 * The backend deliberately withholds the applicant's contact details, the
 * other guarantors, the rule evaluation and the approval trail from
 * guarantors — they only need enough to decide.
 */
export interface GuaranteeRequest {
  id: string;
  member_name: string;
  product: LoanProduct;
  product_name: string;
  amount_requested: string;
  purpose: string;
  term_months: number;
  status: LoanApplicationStatus;
  submitted_at: string | null;
  guarantor_status: GuarantorStatus | null;
  guarantor_id: string | null;
  created_at: string;
}

export interface RepaymentScheduleItem {
  id: string;
  installment_no: number;
  due_cycle: string | null;
  principal_component: string;
  interest_component: string;
  amount_due: string;
  amount_received: string;
  status: RepaymentStatus;
  paid_at: string | null;
}

export interface ActiveLoan {
  id: string;
  application: string;
  member_name: string;
  principal_amount: string;
  approved_amount: string;
  interest_rate: string;
  interest_method: InterestMethod;
  term_months: number;
  total_repayable: string;
  monthly_installment: string;
  status: LoanStatus;
  total_paid: string;
  outstanding_balance: string;
  disbursement_mode: string;
  calculation_snapshot: LoanCalculationSnapshot | null;
  opened_at: string;
  closed_at: string | null;
  repayment_schedule: RepaymentScheduleItem[];
}

export interface EligibilityCheckPayload {
  loan_product_id: string;
  amount?: string;
  term_months?: number;
}

export interface LoanQuotePayload {
  loan_product_id: string;
  amount: string;
  term_months: number;
}

export interface LoanApplicationPayload {
  loan_product: string;
  amount_requested: string;
  purpose: string;
  term_months: number;
  guarantor_member_ids?: string[];
  /** Latest payslip — required; sent as multipart, not JSON. */
  payslip: File;
}
