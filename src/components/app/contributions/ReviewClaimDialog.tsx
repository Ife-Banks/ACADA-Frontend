"use client";

/**
 * ReviewClaimDialog — officer confirms or rejects a member's payment claim.
 *
 * Confirming credits the member's contribution ledger exactly as a manual
 * entry confirmation would; rejecting leaves the entry open with the
 * officer's note visible to the member.
 *
 * Calls POST /contributions/claims/{id}/review/
 */

import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, XCircle, Hash, FileText, Paperclip, Loader2 } from "lucide-react";
import { toast } from "@/lib/action-feedback";
import { NmDialog } from "@/components/app/shared/NmDialog";
import { NmField, NmTextarea, NmErrorBanner } from "@/components/app/shared/NmField";
import { getClaimReceipt, reviewClaim } from "@/lib/api/contributions";
import { qk } from "@/lib/query-keys";
import type { ContributionClaim } from "@/lib/types";
import { ApiError } from "@/lib/api/client";

interface Props {
  open: boolean;
  onClose: () => void;
  claim: ContributionClaim | null;
  cycleId: string;
}

export function ReviewClaimDialog({ open, onClose, claim, cycleId }: Props) {
  const [reviewNote, setReviewNote] = useState("");
  const [serverError, setServerError] = useState<string | null>(null);
  const [receiptUrl, setReceiptUrl] = useState<string | null>(null);
  const [receiptType, setReceiptType] = useState("");
  const [receiptLoading, setReceiptLoading] = useState(false);
  const [receiptError, setReceiptError] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const { mutate, isPending } = useMutation({
    mutationFn: (decision: "confirm" | "reject") =>
      reviewClaim(claim!.id, {
        decision,
        review_note: reviewNote || undefined,
      }),
    onSuccess: (_data, decision) => {
      toast.success(
        decision === "confirm"
          ? `Payment confirmed for ${claim?.member_name}.`
          : `Claim rejected for ${claim?.member_name}.`
      );
      queryClient.invalidateQueries({ queryKey: qk.contributions.claims(1, 100) });
      queryClient.invalidateQueries({ queryKey: qk.contributions.claimsPendingCount });
      queryClient.invalidateQueries({ queryKey: qk.contributions.cycle(cycleId) });
      queryClient.invalidateQueries({
        queryKey: [...qk.contributions.root, "cycles", cycleId, "entries"],
      });
      handleClose();
    },
    onError: (err) => {
      setServerError(
        err instanceof ApiError ? err.messages[0] : "Review failed."
      );
    },
  });

  function handleClose() {
    setReviewNote("");
    setServerError(null);
    onClose();
  }

  useEffect(() => () => {
    if (receiptUrl) URL.revokeObjectURL(receiptUrl);
  }, [receiptUrl]);

  async function openReceipt() {
    if (!claim) return;
    setReceiptLoading(true);
    setReceiptError(null);
    try {
      const blob = await getClaimReceipt(claim.id);
      setReceiptUrl((previous) => {
        if (previous) URL.revokeObjectURL(previous);
        return URL.createObjectURL(blob);
      });
      setReceiptType(blob.type);
    } catch {
      setReceiptError("Could not open this receipt. Please try again.");
    } finally {
      setReceiptLoading(false);
    }
  }

  if (!claim) return null;

  const fmt = (v?: string | null) =>
    `₦${parseFloat(v || "0").toLocaleString("en-NG")}`;

  return (
    <NmDialog
      open={open}
      onClose={handleClose}
      title={claim.status === "submitted" ? "Review payment claim" : "Payment claim"}
      description={`${claim.member_name} reported a payment for ${claim.cycle_period}.`}
      hideFooter
    >
      <div className="flex flex-col gap-4">
        {/* Claim summary */}
        <div className="nm-inset rounded-xl px-4 py-3 grid grid-cols-2 gap-2">
          {[
            { label: "Member",        value: claim.member_name },
            { label: "Cycle",         value: claim.cycle_period },
            { label: "Amount claimed", value: fmt(claim.amount) },
            { label: "Amount due",    value: fmt(claim.amount_due) },
          ].map(({ label, value }) => (
            <div key={label}>
              <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-semibold">
                {label}
              </p>
              <p className="text-xs font-bold text-foreground truncate">{value}</p>
            </div>
          ))}
        </div>

        {(claim.reference || claim.note) && (
          <div className="flex flex-col gap-2">
            {claim.reference && (
              <div className="flex items-start gap-2 text-sm">
                <Hash className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
                <div>
                  <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-semibold">
                    Reference
                  </p>
                  <p className="font-semibold text-foreground">{claim.reference}</p>
                </div>
              </div>
            )}
            {claim.note && (
              <div className="flex items-start gap-2 text-sm">
                <FileText className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
                <div>
                  <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-semibold">
                    Member note
                  </p>
                  <p className="text-foreground">{claim.note}</p>
                </div>
              </div>
            )}
          </div>
        )}

        {claim.receipt_name && (
          <section className="rounded-xl border border-border bg-surface p-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2">
                <Paperclip className="h-4 w-4 shrink-0 text-brand-primary" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-foreground">Payment receipt</p>
                  <p className="truncate text-xs text-muted-foreground">{claim.receipt_name}</p>
                </div>
              </div>
              <button type="button" onClick={openReceipt} disabled={receiptLoading} className="nm-btn-ghost shrink-0 rounded-lg px-3 py-2 text-xs font-semibold">
                {receiptLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : receiptUrl ? "Reload" : "View receipt"}
              </button>
            </div>
            {receiptError && <p role="alert" className="mt-2 text-xs text-destructive">{receiptError}</p>}
            {receiptUrl && (receiptType.startsWith("image/") ? (
              <img src={receiptUrl} alt="Uploaded payment receipt" className="mt-3 max-h-72 w-full rounded-lg border border-border object-contain" />
            ) : (
              <iframe title="Uploaded payment receipt" src={receiptUrl} className="mt-3 h-72 w-full rounded-lg border border-border" />
            ))}
          </section>
        )}

        {claim.review_note && (
          <p className="text-xs text-muted-foreground">
            Previous review note: {claim.review_note}
          </p>
        )}

        {claim.status === "submitted" && (
          <>
            <NmField
              label="Review note"
              hint="Optional — shown to the member, especially useful when rejecting."
            >
              <NmTextarea
                rows={2}
                placeholder="e.g. Confirmed against GTB statement"
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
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
                Close
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={() => mutate("reject")}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-destructive/40 text-destructive font-semibold text-sm py-2.5 hover:bg-destructive/10 transition-colors duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <XCircle className="w-4 h-4" />
                Reject
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={() => mutate("confirm")}
                className="nm-btn-primary flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-brand-primary py-2.5 text-sm font-semibold text-white hover:bg-brand-primary-hover transition-colors duration-200 disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
              >
                <CheckCircle2 className="w-4 h-4" />
                {isPending ? "Working…" : "Confirm"}
              </button>
            </div>
          </>
        )}
      </div>
    </NmDialog>
  );
}
