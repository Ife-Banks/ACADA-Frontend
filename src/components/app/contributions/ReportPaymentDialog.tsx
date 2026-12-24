"use client";

/**
 * ReportPaymentDialog — member reports a contribution payment.
 *
 * Opens from a row in My Contributions when the entry is still open
 * (pending/partial/missed/late) and has no submitted claim. The member
 * states the amount paid plus an optional transfer/bank reference and
 * note; an officer reviews it on the cycle detail page.
 *
 * Calls POST /contributions/claims/
 */

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { DollarSign, FileText, Hash, UploadCloud, X } from "lucide-react";
import { toast } from "@/lib/action-feedback";
import { NmDialog } from "@/components/app/shared/NmDialog";
import {
  NmField,
  NmInput,
  NmTextarea,
  NmErrorBanner,
} from "@/components/app/shared/NmField";
import { createClaim } from "@/lib/api/contributions";
import { qk } from "@/lib/query-keys";
import type { ContributionEntry } from "@/lib/types";
import { ApiError } from "@/lib/api/client";
import { useState } from "react";

const schema = z.object({
  amount: z
    .string()
    .min(1, "Enter the amount you paid")
    .refine((v) => parseFloat(v) > 0, "Amount must be greater than zero"),
  reference: z.string().max(200, "Reference is too long").optional(),
  note: z.string().max(1000, "Note is too long").optional(),
});
type FormValues = z.infer<typeof schema>;

interface Props {
  open: boolean;
  onClose: () => void;
  entry: ContributionEntry | null;
}

export function ReportPaymentDialog({ open, onClose, entry }: Props) {
  const [serverError, setServerError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<File | null>(null);
  const [evidenceError, setEvidenceError] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      amount: entry?.amount_due ?? "",
      reference: "",
      note: "",
    },
  });

  const { mutate, isPending } = useMutation({
    mutationFn: (values: FormValues) =>
      createClaim({
        entry: entry!.id,
        amount: values.amount,
        reference: values.reference || undefined,
        note: values.note || undefined,
        receipt,
      }),
    onSuccess: () => {
      toast.success("Payment reported — an officer will review it shortly.");
      queryClient.invalidateQueries({ queryKey: qk.contributions.claims(1, 100) });
      queryClient.invalidateQueries({ queryKey: qk.contributions.claimsPendingCount });
      queryClient.invalidateQueries({ queryKey: qk.contributions.list(1, 25) });
      handleClose();
    },
    onError: (err) => {
      setServerError(
        err instanceof ApiError ? err.messages[0] : "Could not submit the claim."
      );
    },
  });

  function handleClose() {
    reset();
    setReceipt(null);
    setEvidenceError(null);
    setServerError(null);
    onClose();
  }

  if (!entry) return null;

  const amountDue = parseFloat(entry.amount_due);

  return (
    <NmDialog
      open={open}
      onClose={handleClose}
      title="Report a payment"
      description={`Tell the society you paid for the ${entry.cycle_display ?? entry.cycle} contribution.`}
      hideFooter
    >
      <form
        onSubmit={handleSubmit((values) => {
          if (!values.reference?.trim() && !receipt) {
            setEvidenceError("Add a payment reference or upload a receipt to support your report.");
            return;
          }
          setEvidenceError(null);
          mutate(values);
        })}
        className="flex flex-col gap-4"
        noValidate
      >
        {/* Entry summary tile */}
        <div className="nm-inset rounded-xl px-4 py-3 grid grid-cols-2 gap-2">
          {[
            { label: "Cycle",      value: entry.cycle_display ?? entry.cycle },
            { label: "Amount due", value: `₦${amountDue.toLocaleString("en-NG")}` },
            { label: "Already received", value: `₦${parseFloat(entry.amount_received || "0").toLocaleString("en-NG")}` },
            { label: "Status",     value: entry.status },
          ].map(({ label, value }) => (
            <div key={label}>
              <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-semibold">
                {label}
              </p>
              <p className="text-xs font-bold text-foreground capitalize truncate">
                {value}
              </p>
            </div>
          ))}
        </div>

        <NmField
          label="Amount paid (₦)"
          error={errors.amount?.message}
          hint={`Due: ₦${amountDue.toLocaleString("en-NG")} — enter the exact amount you transferred.`}
          required
        >
          <NmInput
            icon={DollarSign}
            type="number"
            min={0}
            step="0.01"
            placeholder={entry.amount_due}
            error={!!errors.amount}
            {...register("amount")}
          />
        </NmField>

        <NmField
          label="Transfer / payment reference"
          error={errors.reference?.message}
          hint="Enter a bank transfer reference or teller number, or upload your receipt below."
        >
          <NmInput
            icon={Hash}
            type="text"
            placeholder="e.g. GTB-839201"
            {...register("reference")}
          />
        </NmField>

        <NmField
          label="Payment receipt"
          error={evidenceError ?? undefined}
          hint="Optional if you entered a reference. PDF, JPG or PNG up to 5 MB."
        >
          {receipt ? (
            <div className="flex items-center gap-3 rounded-xl border border-border bg-surface px-3 py-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-primary/10 text-brand-primary">
                <FileText className="h-4 w-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-foreground">{receipt.name}</span>
                <span className="block text-xs text-muted-foreground">{(receipt.size / 1024 / 1024).toFixed(2)} MB</span>
              </span>
              <button
                type="button"
                onClick={() => setReceipt(null)}
                className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
                aria-label="Remove receipt"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-border bg-surface px-4 py-3 transition-colors hover:border-brand-primary/50 hover:bg-brand-primary/5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-primary/10 text-brand-primary">
                <UploadCloud className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-sm font-semibold text-foreground">Choose receipt file</span>
                <span className="block text-xs text-muted-foreground">PDF, JPG or PNG · max 5 MB</span>
              </span>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                className="sr-only"
                onChange={(event) => {
                  const file = event.currentTarget.files?.[0] ?? null;
                  setReceipt(file);
                  setEvidenceError(null);
                  event.currentTarget.value = "";
                }}
              />
            </label>
          )}
        </NmField>

        <NmField
          label="Note"
          error={errors.note?.message}
          hint="Optional — anything the reviewer should know."
        >
          <NmTextarea
            rows={3}
            placeholder="e.g. Paid via POS on the 3rd"
            {...register("note")}
          />
        </NmField>

        {serverError && <NmErrorBanner message={serverError} />}

        <div className="flex gap-3 pt-1">
          <button
            type="button"
            onClick={handleClose}
            disabled={isPending}
            className="nm-btn-ghost flex-1 rounded-xl py-2.5 text-sm font-semibold text-foreground border border-border disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isPending}
            className="nm-btn-primary flex-1 flex items-center justify-center gap-2 rounded-xl bg-brand-primary py-2.5 text-sm font-semibold text-white hover:bg-brand-primary-hover transition-colors duration-200 disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
          >
            {isPending ? (
              <span className="flex items-center gap-1.5">
                <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4l3-3-3-3V4a10 10 0 100 20v-4l-3 3 3 3v-2a8 8 0 01-8-8z" />
                </svg>
                Submitting…
              </span>
            ) : (
              "Submit claim"
            )}
          </button>
        </div>
      </form>
    </NmDialog>
  );
}
