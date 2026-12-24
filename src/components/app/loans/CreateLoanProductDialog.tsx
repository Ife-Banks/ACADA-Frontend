"use client";

/**
 * CreateLoanProductDialog — form for creating a new loan product
 * (rates, terms, guarantor requirements, auto-approval threshold).
 */

import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { toast } from "@/lib/action-feedback";
import { Landmark } from "lucide-react";
import { NmDialog } from "@/components/app/shared/NmDialog";
import { NmField, NmInput, NmSelect, NmTextarea, NmErrorBanner } from "@/components/app/shared/NmField";
import { SetupFormSection } from "@/components/app/shared/SetupFormSection";
import { createLoanProduct, updateLoanProduct } from "@/lib/api/loans";
import { qk } from "@/lib/query-keys";
import { ApiError } from "@/lib/api/client";
import { RATE_PERIODS, CONTRIBUTION_BASES } from "@/lib/types/loans";
import type { LoanProduct } from "@/lib/types";

const schema = z.object({
  name: z.string().trim().min(2, "Enter a product name"),
  // Description is optional on the backend, so legacy products with a blank
  // description remain editable.
  description: z.string().trim(),
  min_amount: z.string().optional(),
  max_amount: z
    .string()
    .min(1, "Enter the maximum amount")
    .refine((v) => Number(v) > 0, "Must be greater than 0"),
  interest_rate: z
    .string()
    .min(1, "Enter the interest rate")
    .refine((v) => Number(v) >= 0, "Rate cannot be negative"),
  interest_method: z.enum(["flat", "reducing"] as const, {
    error: "Choose how the interest is charged",
  }),
  rate_period: z.enum(["annual", "monthly", "term"] as const, {
    error: "Choose the rate period",
  }),
  contribution_base: z.enum(["all_time", "lookback"] as const, {
    error: "Choose the contribution base",
  }),
  contribution_lookback_months: z.string().optional(),
  minimum_contribution_count: z.string().optional(),
  minimum_contribution_percentage: z.string().optional(),
  required_share_units: z.string().optional(),
  min_term_months: z
    .string()
    .min(1, "Enter the minimum term")
    .refine((v) => Number(v) > 0, "Must be greater than 0"),
  max_term_months: z
    .string()
    .min(1, "Enter the maximum term")
    .refine((v) => Number(v) > 0, "Must be greater than 0"),
  guarantor_required_count: z
    .string()
    .min(1, "Enter the guarantor count"),
  max_multiplier: z
    .string()
    .min(1, "Enter the multiplier"),
  min_membership_months: z.string().min(1),
  min_contribution_months: z.string().min(1),
  auto_approval_threshold: z.string().min(1),
})
  .refine((values) => !values.min_amount || Number(values.min_amount) <= Number(values.max_amount), {
    message: "Minimum amount cannot exceed the maximum",
    path: ["min_amount"],
  })
  .refine((values) => Number(values.min_term_months) <= Number(values.max_term_months), {
    message: "Minimum term cannot exceed the maximum",
    path: ["min_term_months"],
  })
  .refine(
    (values) => values.contribution_base !== "lookback" || (!!values.contribution_lookback_months && Number(values.contribution_lookback_months) > 0),
    { message: "Enter the look-back period in months", path: ["contribution_lookback_months"] }
  );

type FormValues = z.infer<typeof schema>;

interface Props {
  open: boolean;
  onClose: () => void;
  /** When set, the dialog edits this product instead of creating a new one. */
  product?: LoanProduct | null;
}

export function CreateLoanProductDialog({ open, onClose, product }: Props) {
  const [serverError, setServerError] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      min_membership_months: "0",
      min_contribution_months: "0",
      max_multiplier: "3",
      auto_approval_threshold: "0",
      interest_method: "flat",
      rate_period: "annual",
      contribution_base: "all_time",
    },
  });

  /*
   * `useWatch` rather than `watch()` — the whole-form `watch()` makes the
   * compiler skip memoising this component, and all this needs is one field.
   */
  const interestMethod = useWatch({ control, name: "interest_method" });
  const contributionBase = useWatch({ control, name: "contribution_base" });

  useEffect(() => {
    if (!open) return;
    reset({
      name: product?.name ?? "",
      description: product?.description ?? "",
      min_amount: product?.min_amount ?? "",
      max_amount: product?.max_amount ?? "",
      interest_rate: product?.interest_rate ?? "",
      interest_method: product?.interest_method ?? "flat",
      rate_period: product?.rate_period ?? "annual",
      contribution_base: product?.contribution_base ?? "all_time",
      contribution_lookback_months: product?.contribution_lookback_months?.toString() ?? "",
      minimum_contribution_count: product?.minimum_contribution_count?.toString() ?? "",
      minimum_contribution_percentage: product?.minimum_contribution_percentage ?? "",
      required_share_units: product?.required_share_units?.toString() ?? "",
      min_term_months: product ? String(product.min_term_months) : "",
      max_term_months: product ? String(product.max_term_months) : "",
      guarantor_required_count: product
        ? String(product.guarantor_required_count)
        : "",
      max_multiplier: product?.max_multiplier ?? "3",
      min_membership_months: product
        ? String(product.min_membership_months)
        : "0",
      min_contribution_months: product
        ? String(product.min_contribution_months)
        : "0",
      auto_approval_threshold: product?.auto_approval_threshold ?? "0",
    });
  }, [open, product, reset]);

  // Closing clears the stale error so the next open starts clean.
  function handleClose() {
    setServerError(null);
    onClose();
  }

  const { mutate, isPending } = useMutation({
    mutationFn: (payload: Partial<LoanProduct>) =>
      product
        ? updateLoanProduct(product.id, payload)
        : createLoanProduct(payload),
    onSuccess: () => {
      toast.success(product ? "Loan product updated" : "Loan product created");
      queryClient.invalidateQueries({ queryKey: qk.loans.root });
      setServerError(null);
      onClose();
    },
    onError: (err) => {
      setServerError(
        err instanceof ApiError
          ? err.messages[0]
          : `Could not ${product ? "update" : "create"} the loan product. Please try again.`
      );
    },
  });

  function onSubmit(values: FormValues) {
    setServerError(null);
    mutate({
      name: values.name,
      description: values.description,
      min_membership_months: Number(values.min_membership_months),
      min_contribution_months: Number(values.min_contribution_months),
      guarantor_required_count: Number(values.guarantor_required_count),
      min_amount: values.min_amount || null,
      max_amount: values.max_amount,
      max_multiplier: values.max_multiplier,
      interest_rate: values.interest_rate,
      interest_method: values.interest_method,
      rate_period: values.rate_period,
      contribution_base: values.contribution_base,
      contribution_lookback_months:
        values.contribution_base === "lookback" && values.contribution_lookback_months
          ? Number(values.contribution_lookback_months)
          : null,
      minimum_contribution_count: values.minimum_contribution_count ? Number(values.minimum_contribution_count) : null,
      minimum_contribution_percentage: values.minimum_contribution_percentage || null,
      required_share_units: values.required_share_units ? Number(values.required_share_units) : 0,
      max_term_months: Number(values.max_term_months),
      min_term_months: Number(values.min_term_months),
      auto_approval_threshold: values.auto_approval_threshold,
      is_active: product ? product.is_active : true,
    });
  }

  return (
    <NmDialog
      className="loan-products-dialog max-w-2xl"
      open={open}
      onClose={handleClose}
      title={product ? "Edit Loan Product" : "Create Loan Product"}
      description={
        product
          ? "Update rates, terms, guarantor requirements and approval rules."
          : "Set the amount, interest, repayment terms and eligibility rules members must meet."
      }
      confirmLabel={
        isPending
          ? product
            ? "Saving…"
            : "Creating…"
          : product
          ? "Save changes"
          : "Create product"
      }
      onConfirm={handleSubmit(onSubmit)}
      loading={isPending}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="setup-product-form">
        <SetupFormSection title="Product details" description="Give members a clear name for this loan option.">
          <NmField label="Product name" error={errors.name?.message} required>
            <NmInput icon={Landmark} placeholder="e.g. Staff Salary Advance" error={!!errors.name} {...register("name")} />
          </NmField>
          <NmField label="Description" error={errors.description?.message}>
            <NmTextarea placeholder="Who is this loan for, and what can it be used for?" rows={2} error={!!errors.description} {...register("description")} />
          </NmField>
        </SetupFormSection>

        <SetupFormSection title="Amount and interest" description="Set the borrowing range and how the interest rate is applied.">
          <div className="setup-form-grid setup-form-grid-two">
            <NmField label="Minimum amount (₦)" error={errors.min_amount?.message}>
              <NmInput type="number" placeholder="e.g. 50000" min={0} error={!!errors.min_amount} {...register("min_amount")} />
            </NmField>
            <NmField label="Maximum amount (₦)" error={errors.max_amount?.message} required>
              <NmInput type="number" placeholder="e.g. 5000000" min={0} error={!!errors.max_amount} {...register("max_amount")} />
            </NmField>
          </div>
          <div className="setup-form-grid setup-form-grid-two">
            <NmField label="Interest rate (%)" hint="Enter 5 for five percent." error={errors.interest_rate?.message} required>
              <NmInput type="number" placeholder="e.g. 5" min={0} step="0.01" error={!!errors.interest_rate} {...register("interest_rate")} />
            </NmField>
            <NmField label="Interest basis" hint={interestMethod === "reducing" ? "Charged on the remaining balance; the interest portion falls as the member repays." : "Charged on the original amount for the full term."} error={errors.interest_method?.message} required>
              <NmSelect error={!!errors.interest_method} {...register("interest_method")}>
                <option value="flat">Flat (simple) interest</option>
                <option value="reducing">Reducing balance</option>
              </NmSelect>
            </NmField>
          </div>
          <NmField label="Rate period" hint="Choose whether the rate applies per year, month or loan term." error={errors.rate_period?.message} required>
            <NmSelect error={!!errors.rate_period} {...register("rate_period")}>
              {RATE_PERIODS.map((period) => <option key={period.value} value={period.value}>{period.label}</option>)}
            </NmSelect>
          </NmField>
        </SetupFormSection>

        <SetupFormSection title="Member eligibility" description="Set the minimum membership and contribution history required to apply.">
          <NmField label="Contribution history" hint="Choose which contributions count toward eligibility." error={errors.contribution_base?.message} required>
            <NmSelect error={!!errors.contribution_base} {...register("contribution_base")}>
              {CONTRIBUTION_BASES.map((base) => <option key={base.value} value={base.value}>{base.label}</option>)}
            </NmSelect>
          </NmField>
          {contributionBase === "lookback" && (
            <NmField label="Look-back period (months)" hint="Only contributions from this recent period are counted." error={errors.contribution_lookback_months?.message} required>
              <NmInput type="number" placeholder="e.g. 12" min={1} error={!!errors.contribution_lookback_months} {...register("contribution_lookback_months")} />
            </NmField>
          )}
          <div className="setup-form-grid setup-form-grid-two">
            <NmField label="Minimum contribution count" hint="Number of confirmed contributions." error={errors.minimum_contribution_count?.message}>
              <NmInput type="number" placeholder="e.g. 6" min={0} error={!!errors.minimum_contribution_count} {...register("minimum_contribution_count")} />
            </NmField>
            <NmField label="Minimum contributions paid (%)" hint="For example, 80 means at least 80% paid." error={errors.minimum_contribution_percentage?.message}>
              <NmInput type="number" placeholder="e.g. 80" min={0} max={100} error={!!errors.minimum_contribution_percentage} {...register("minimum_contribution_percentage")} />
            </NmField>
          </div>
          <div className="setup-form-grid setup-form-grid-two">
            <NmField label="Minimum membership (months)" hint="Enter 0 to remove this requirement." error={errors.min_membership_months?.message}>
              <NmInput type="number" min={0} error={!!errors.min_membership_months} {...register("min_membership_months")} />
            </NmField>
            <NmField label="Minimum contribution history (months)" hint="Enter 0 to remove this requirement." error={errors.min_contribution_months?.message}>
              <NmInput type="number" min={0} error={!!errors.min_contribution_months} {...register("min_contribution_months")} />
            </NmField>
          </div>
          <NmField label="Required share units" hint="Leave blank or enter 0 if share ownership is not required." error={errors.required_share_units?.message}>
            <NmInput type="number" placeholder="e.g. 10" min={0} error={!!errors.required_share_units} {...register("required_share_units")} />
          </NmField>
        </SetupFormSection>

        <SetupFormSection title="Repayment and review" description="Define the repayment range, guarantors and automatic approval limit.">
          <div className="setup-form-grid setup-form-grid-two">
            <NmField label="Minimum term (months)" error={errors.min_term_months?.message} required>
              <NmInput type="number" placeholder="e.g. 3" min={1} error={!!errors.min_term_months} {...register("min_term_months")} />
            </NmField>
            <NmField label="Maximum term (months)" error={errors.max_term_months?.message} required>
              <NmInput type="number" placeholder="e.g. 24" min={1} error={!!errors.max_term_months} {...register("max_term_months")} />
            </NmField>
          </div>
          <div className="setup-form-grid setup-form-grid-two">
            <NmField label="Guarantors required" hint="Number of active members who must guarantee the application." error={errors.guarantor_required_count?.message} required>
              <NmInput type="number" placeholder="e.g. 2" min={0} error={!!errors.guarantor_required_count} {...register("guarantor_required_count")} />
            </NmField>
            <NmField label="Maximum contribution multiplier" hint="Maximum loan as a multiple of contributions." error={errors.max_multiplier?.message}>
              <NmInput type="number" placeholder="e.g. 3" min={0} step="0.1" error={!!errors.max_multiplier} {...register("max_multiplier")} />
            </NmField>
          </div>
          <NmField label="Automatic approval limit (₦)" hint="Applications at or below this amount are approved automatically. Enter 0 to require review for every application." error={errors.auto_approval_threshold?.message}>
            <NmInput type="number" min={0} placeholder="0" error={!!errors.auto_approval_threshold} {...register("auto_approval_threshold")} />
          </NmField>
        </SetupFormSection>

        {serverError && <NmErrorBanner message={serverError} />}
      </form>
    </NmDialog>
  );
}
