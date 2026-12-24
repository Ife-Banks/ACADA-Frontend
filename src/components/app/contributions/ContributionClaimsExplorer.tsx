"use client";

import { useState } from "react";
import { ClipboardCheck, FileText, Inbox } from "lucide-react";
import { useClaims } from "@/hooks/useContributions";
import { useClaimsPendingCount } from "@/hooks/useContributions";
import type { ContributionClaim } from "@/lib/types";
import { NmErrorBanner, NmSelect } from "@/components/app/shared/NmField";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ClaimStatusBadge } from "./ContributionBadges";
import { ReviewClaimDialog } from "./ReviewClaimDialog";

const money = (amount: string) => `₦${Number(amount || 0).toLocaleString("en-NG")}`;
const date = (value: string) => new Date(value).toLocaleDateString("en-NG", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

export function ContributionClaimsExplorer() {
  const [filter, setFilter] = useState("submitted");
  const [selectedClaim, setSelectedClaim] = useState<ContributionClaim | null>(null);
  const claims = useClaims(1, 100, { status: filter === "all" ? undefined : filter });
  const pending = useClaimsPendingCount();
  const rows = claims.data?.results ?? [];

  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="nm-raised-lg rounded-2xl p-5">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-brand-primary/10 text-brand-primary">
            <ClipboardCheck className="h-5 w-5" />
          </div>
          <p className="text-2xl font-bold text-foreground">{pending.isLoading ? "…" : pending.data?.count ?? 0}</p>
          <p className="mt-1 text-sm font-semibold text-muted-foreground">Awaiting review</p>
        </div>
        <div className="nm-raised-lg rounded-2xl p-5">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-brand-primary/10 text-brand-primary">
            <FileText className="h-5 w-5" />
          </div>
          <p className="text-2xl font-bold text-foreground">{claims.isLoading ? "…" : claims.data?.count ?? 0}</p>
          <p className="mt-1 text-sm font-semibold text-muted-foreground">Claims in this view</p>
        </div>
      </div>

      <section className="nm-raised-lg overflow-hidden rounded-3xl">
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-foreground">Member payment reports</h2>
            <p className="mt-1 text-sm text-muted-foreground">Check the payment details and receipt, then confirm or reject each claim.</p>
          </div>
          <NmSelect value={filter} onChange={(event) => setFilter(event.target.value)} className="sm:w-48">
            <option value="submitted">Awaiting review</option>
            <option value="all">All claims</option>
            <option value="confirmed">Confirmed</option>
            <option value="rejected">Rejected</option>
          </NmSelect>
        </div>

        {claims.isError ? (
          <div className="p-4"><NmErrorBanner message="Could not load payment reports. Please try again." /></div>
        ) : claims.isLoading ? (
          <div className="space-y-3 p-4">
            {Array.from({ length: 5 }).map((_, index) => <Skeleton key={index} className="h-14 w-full rounded-xl" />)}
          </div>
        ) : rows.length === 0 ? (
          <div className="flex flex-col items-center gap-3 px-4 py-14 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground"><Inbox className="h-7 w-7" /></span>
            <p className="text-sm font-bold text-foreground">No payment reports here yet.</p>
            <p className="max-w-sm text-sm text-muted-foreground">Member reports will appear after a contribution cycle has been created and a member submits a payment reference or receipt.</p>
          </div>
        ) : (
          <div className="overflow-x-auto px-4 pb-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Member and cycle</TableHead>
                  <TableHead>Reported</TableHead>
                  <TableHead>Payment evidence</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((claim) => (
                  <TableRow key={claim.id}>
                    <TableCell className="min-w-48">
                      <p className="font-semibold text-foreground">{claim.member_name}</p>
                      <p className="text-xs text-muted-foreground">{claim.cycle_period} · {date(claim.created_at)}</p>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <p className="font-semibold text-foreground">{money(claim.amount)}</p>
                      <p className="text-xs text-muted-foreground">of {money(claim.amount_due)} due</p>
                    </TableCell>
                    <TableCell className="min-w-40 max-w-56">
                      <p className="truncate text-sm text-foreground">{claim.reference || "No reference"}</p>
                      {claim.receipt_name && <p className="truncate text-xs text-brand-primary">Receipt attached</p>}
                      {claim.note && <p className="truncate text-xs text-muted-foreground">{claim.note}</p>}
                    </TableCell>
                    <TableCell><ClaimStatusBadge status={claim.status} /></TableCell>
                    <TableCell className="text-right">
                      <button type="button" onClick={() => setSelectedClaim(claim)} className="nm-btn-ghost rounded-xl border border-border px-3 py-2 text-xs font-semibold text-brand-primary">
                        {claim.status === "submitted" ? "Review" : "View"}
                      </button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </section>

      <ReviewClaimDialog
        open={!!selectedClaim}
        onClose={() => setSelectedClaim(null)}
        claim={selectedClaim}
        cycleId={selectedClaim?.cycle_id ?? ""}
      />
    </div>
  );
}
