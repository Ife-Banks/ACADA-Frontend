/**
 * Tenant / platform admin types.
 */

export type TenantStatus = "active" | "suspended" | "deactivated";
export type OnboardingState = "pending" | "configuring" | "importing" | "active";
export type CooperativeType =
  | "academic"
  | "workplace"
  | "community"
  | "savings_credit"
  | "housing"
  | "agricultural"
  | "multipurpose"
  | "other";

export interface TenantBranding {
  logo_url: string;
  primary_color: string;
  secondary_color: string;
  app_name_override: string;
}

export interface TenantSettings {
  currency: string;
  timezone: string;
  locale: string;
  financial_year_start_month: number;
  new_member_contribution_start: "joining_month" | "next_month";
  notification_policy: Record<string, unknown>;
}

export interface TenantRuleSet {
  id: string;
  version: number;
  active_from: string;
  active_to: string | null;
  rules: Record<string, unknown>;
  notes: string;
  is_active: boolean;
  created_at: string;
}

export interface TenantSummary {
  id: string;
  code: string;
  name: string;
  cooperative_type: CooperativeType;
  status: TenantStatus;
  onboarding_state: OnboardingState;
  institution_name: string;
  created_at: string;
}

export interface TenantDetail extends TenantSummary {
  description: string;
  primary_contact_email: string;
  primary_contact_phone: string;
  address: string;
  branding: TenantBranding | null;
  settings: TenantSettings | null;
  active_rule_set: TenantRuleSet | null;
  updated_at: string;
  provisioning?: {
    roles_created: string[];
    rule_set_version: number | null;
    admin_email: string | null;
    admin_invited: boolean;
  };
}

export interface TenantOnboardingStep {
  key: string;
  label: string;
  done: boolean;
  /** Optional steps never block `complete`. */
  optional?: boolean;
  /** Extra context, e.g. "12/40 members have payroll numbers". */
  detail?: string;
}

export interface TenantOnboarding {
  tenant: string;
  onboarding_state: string;
  steps: TenantOnboardingStep[];
  completed: number;
  total: number;
  complete: boolean;
  /** ISO timestamp the admin snoozed the wizard until, or null. */
  snoozed_until: string | null;
}

export interface CreateTenantPayload {
  code: string;
  name: string;
  cooperative_type: CooperativeType;
  description?: string;
  primary_contact_email: string;
  primary_contact_phone?: string;
  institution_name?: string;
  address?: string;
  admin_email?: string;
  admin_first_name?: string;
  admin_last_name?: string;
  seed_default_rules?: boolean;
}
