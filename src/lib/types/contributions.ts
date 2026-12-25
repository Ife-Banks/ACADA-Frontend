/**
 * Contribution domain types — plans, cycles, entries, penalties, ledger,
 * shares, dividends, agreements, and exit requests.
 */

export type CycleStatus = "open" | "processing" | "closed";
export type EntryType = "regular" | "extra" | "adjustment";
export type EntryStatus =
  | "pending"
  | "confirmed"
  | "missed"
  | "partial"
  | "late"
  | "reversed"
  | "adjusted";
export type PenaltyType = "late_payment" | "missed_payment" | "other";
export type PenaltyStatus = "pending" | "applied" | "waived";
export type LedgerEventType =
  | "contribution_credit"
  | "extra_contribution"
  | "penalty_debit"
  | "loan_disbursement"
  | "loan_repayment"
  | "adjustment_credit"
  | "adjustment_debit";

export interface ContributionPlan {
  id: string;
  plan_name: string;
  amount_fixed: string;
  allows_extra: boolean;
  is_default: boolean;
  effective_from: string;
  effective_to: string | null;
  description: string;
  is_active: boolean;
  // New fields
  minimum_amount: string | null;
  qualifying_membership_months: number | null;
  qualifying_periods: number | null;
  minimum_paid_periods: number | null;
  minimum_paid_percentage: string | null;
  grace_period_days: number;
  withdrawal_policy: string;
  policy_version: number;
  created_at: string;
  updated_at: string;
}

export interface ContributionCycle {
  id: string;
  cycle_month: number;
  cycle_year: number;
  period_display: string;
  status: CycleStatus;
  generated_by: string | null;
  /** Display name of the officer who generated the cycle (null if unknown). */
  generated_by_name: string | null;
  generated_at: string | null;
  closed_at: string | null;
  notes: string;
  entry_count: number;
  confirmed_count: number;
  created_at: string;
}

export interface ContributionEntry {
  id: string;
  cycle: string;
  /** Human-readable cycle label (e.g. "January 2027"). */
  cycle_display?: string;
  member_profile: string;
  member_name: string;
  member_email: string;
  member_payroll_no: string;
  entry_type: EntryType;
  amount_due: string;
  amount_received: string;
  source_reference: string;
  status: EntryStatus;
  // New fields
  contribution_agreement: string | null;
  policy_version: number;
  rule_snapshot: Record<string, unknown>;
  confirmed_by: string | null;
  /** Display name of the officer who confirmed the entry (null if unknown). */
  confirmed_by_name: string | null;
  confirmed_at: string | null;
  created_at: string;
}

export type ClaimStatus = "submitted" | "confirmed" | "rejected" | "cancelled";

/** A member's self-reported contribution payment awaiting officer review. */
export interface ContributionClaim {
  id: string;
  entry: string;
  cycle_id: string;
  cycle_period: string;
  entry_status: EntryStatus;
  member_profile: string;
  member_name: string;
  member_email: string;
  amount: string;
  amount_due: string;
  reference: string;
  receipt_name: string | null;
  note: string;
  status: ClaimStatus;
  reviewed_by: string | null;
  reviewed_by_name: string | null;
  reviewed_at: string | null;
  review_note: string;
  created_at: string;
}

export interface PenaltyEntry {
  id: string;
  member_profile: string;
  member_name: string;
  cycle: string;
  penalty_type: PenaltyType;
  amount: string;
  reason: string;
  status: PenaltyStatus;
  waived_by: string | null;
  /** Display name of the officer who waived the penalty (null if unknown). */
  waived_by_name: string | null;
  waived_reason: string;
  created_at: string;
}

export interface FinancialLedgerEntry {
  id: string;
  member_profile: string;
  member_name: string;
  account: string;
  account_name: string;
  account_code: string;
  event_type: LedgerEventType;
  description: string;
  reference_number: string;
  external_reference: string;
  source_table: string;
  source_id: string;
  debit: string;
  credit: string;
  balance_after: string;
  account_received: string;
  account_withdrawn: string;
  account_balance_after: string;
  posted_at: string;
}

export interface LedgerAccount {
  id: string;
  code: string;
  name: string;
  category: "savings" | "loans" | "land_account" | "share_investments" | "special_deposits" | "custom";
  is_active: boolean;
  member_visible: boolean;
  is_system: boolean;
  sort_order: number;
}

export interface LedgerPostingInput {
  account_id: string;
  member_profile_id: string;
  direction: "received" | "withdrawn";
  amount: string;
  particulars: string;
  external_reference?: string;
}

/** Response from GET /contributions/my/balance/ */
export interface MemberBalance {
  current_balance: string;
  compulsory_balance?: string;
  total_cycles: number;
  total_due: string;
  total_received: string;
  confirmed_count: number;
  missed_count: number;
}

/** Response from GET /contributions/my/summary/ */
export interface MemberContributionSummary extends MemberBalance {
  required_amount: string | null;
  frequency: string;
  qualifying_periods: number | null;
  minimum_paid_periods: number | null;
  minimum_paid_percentage: string | null;
  consecutive_paid_periods: number;
  restricted_during_active_membership: boolean;
}

// ─── Share Capital ────────────────────────────────────────────────────────────

export type ShareOwnershipModel = "unitary" | "multi";
export type ShareholdingStatus = "subscribed" | "part_paid" | "paid" | "cancelled";

export interface ShareProduct {
  id: string;
  name: string;
  code: string;
  description: string;
  price_per_unit: string;
  ownership_model: ShareOwnershipModel;
  min_units: number;
  max_units: number | null;
  authorized_units: number | null;
  issued_units: number;
  version: number;
  effective_from: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Shareholding {
  id: string;
  product: string;
  member_profile: string;
  units: number;
  units_paid: number;
  amount_paid: string;
  unit_price: string;
  status: ShareholdingStatus;
  certificate_reference: string;
  issued_at: string | null;
  created_at: string;
  // Joined fields (when available)
  product_name?: string;
  member_name?: string;
}

export interface ShareTransaction {
  id: string;
  holding: string;
  event: "subscription" | "payment" | "issue" | "dividend" | "reversal";
  units: number;
  amount: string;
  reference: string;
  actor: string;
  note: string;
  created_at: string;
}

// ─── Dividends ────────────────────────────────────────────────────────────────

export type DividendStatus = "proposed" | "approved" | "cancelled";
export type DividendEntitlementStatus =
  | "proposed"
  | "payable"
  | "paid"
  | "withheld"
  | "reinvested"
  | "cancelled";

export interface DividendDeclaration {
  id: string;
  financial_year: string;
  record_date: string;
  per_share_amount: string;
  status: DividendStatus;
  agm_reference: string;
  proposed_by: string;
  approved_by: string | null;
  approved_at: string | null;
  created_at: string;
}

export interface DividendEntitlement {
  id: string;
  declaration: string;
  member_profile: string;
  member_name: string;
  eligible_units: number;
  amount: string;
  status: DividendEntitlementStatus;
  payment_reference: string;
}

export interface DividendEligibilityPreview {
  record_date: string;
  per_share_amount: string;
  members: Array<{
    member_profile: string;
    member_name: string;
    paid_units: number;
    amount: string;
  }>;
  total_amount: string;
}

// ─── Contribution Agreements ──────────────────────────────────────────────────

export interface MemberContributionAgreement {
  id: string;
  member_profile: string;
  plan: string;
  amount: string;
  effective_from: string;
  effective_to: string | null;
  reason: string;
  policy_version: number;
  approved_by: string;
  approved_by_name: string;
  created_at: string;
}

// ─── Exit Requests ────────────────────────────────────────────────────────────

export type ExitRequestStatus =
  | "submitted"
  | "in_review"
  | "approved"
  | "rejected"
  | "settled";

export interface ExitRequest {
  id: string;
  member_profile: string;
  requested_exit_date: string;
  reason: string;
  status: ExitRequestStatus;
  gross_contribution_balance: string | null;
  deductions: Array<{ label: string; amount: string }>;
  proposed_payable: string | null;
  decision_by: string | null;
  decision_reason: string;
  decided_at: string | null;
  policy_version: number;
  payment_reference: string;
  created_at: string;
}

export interface ExitEstimate {
  gross_compulsory_contributions: string;
  proposed_deductions: Array<{ label: string; amount: string }>;
  proposed_payable: string | null;
  status: string;
  note: string;
}
