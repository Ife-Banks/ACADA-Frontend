"use client";

import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { BookOpen, Inbox, Search, TrendingDown, TrendingUp } from "lucide-react";
import { useLedger, useLedgerAccounts } from "@/hooks/useContributions";
import { useAllMembers } from "@/hooks/useMembers";
import { useAuth } from "@/hooks/useAuth";
import { createLedgerPosting } from "@/lib/api/contributions";
import type { LedgerPostingInput } from "@/lib/types/contributions";
import { qk } from "@/lib/query-keys";
import { cn } from "@/lib/utils";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { NmErrorBanner, NmInput, NmSelect } from "@/components/app/shared/NmField";
import { LedgerEventBadge } from "./ContributionBadges";

const PAGE_SIZE = 25;
const money = (value?: string | null) => {
  const amount = Number(value ?? 0);
  return amount ? `₦${amount.toLocaleString("en-NG", { maximumFractionDigits: 2 })}` : "—";
};
const date = (value: string) => new Date(value).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });

/** Account columns are driven by each society's active ledger accounts. */
export function LedgerExplorer({ memberView = false }: { memberView?: boolean }) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [accountId, setAccountId] = useState("");
  const [memberId, setMemberId] = useState("");
  const [direction, setDirection] = useState<"received" | "withdrawn">("received");
  const [amount, setAmount] = useState("");
  const [particulars, setParticulars] = useState("");
  const [externalReference, setExternalReference] = useState("");
  const [postingError, setPostingError] = useState("");
  const { role } = useAuth();
  const canPostOptionalAccount = !memberView && ["SOCIETY_ADMIN", "EXECUTIVE"].includes(role ?? "");
  const queryClient = useQueryClient();
  const list = useLedger(page, PAGE_SIZE);
  const accounts = useLedgerAccounts();
  const members = useAllMembers(canPostOptionalAccount);
  const activeAccounts = (accounts.data ?? []).filter((account) => account.is_active);
  const term = search.trim().toLowerCase();
  const rows = useMemo(() => (list.data?.results ?? []).filter((row) =>
    !term || [row.description, row.reference_number, row.external_reference, row.member_name]
      .some((value) => value?.toLowerCase().includes(term))
  ), [list.data, term]);
  const total = list.data?.count ?? 0;
  const optionalAccounts = activeAccounts.filter((account) => !["savings", "loans", "share_investments"].includes(account.category));
  const posting = useMutation({
    mutationFn: (payload: LedgerPostingInput) => createLedgerPosting(payload),
    onSuccess: () => {
      setPostingError(""); setAmount(""); setParticulars(""); setExternalReference("");
      void queryClient.invalidateQueries({ queryKey: qk.contributions.root });
    },
    onError: (error) => setPostingError(error instanceof Error ? error.message : "Could not record this transaction."),
  });

  return (
    <div className="executive-page executive-ledger-page flex flex-col gap-5">
      <div className="nm-raised-lg rounded-3xl p-5 flex items-start gap-3">
        <span className="w-10 h-10 rounded-xl bg-brand-primary/8 flex items-center justify-center shrink-0"><BookOpen className="w-5 h-5 text-brand-primary" /></span>
        <div>
          <h2 className="text-sm font-bold text-foreground">{memberView ? "Your financial ledger" : "Society financial ledger"}</h2>
          <p className="text-xs text-muted-foreground mt-1 leading-relaxed max-w-3xl">
            Each transaction has a CoopLedger reference number. Account columns follow the accounts enabled for your cooperative; any bank or receipt reference appears with the transaction details.
          </p>
        </div>
      </div>

      {canPostOptionalAccount && optionalAccounts.length > 0 && <details className="nm-raised-lg rounded-3xl overflow-hidden">
        <summary className="cursor-pointer list-none px-5 py-4 text-sm font-bold text-foreground">Record land, deposit, or custom account transaction</summary>
        <form className="grid gap-3 border-t border-border p-5 sm:grid-cols-2 lg:grid-cols-3" onSubmit={(event) => {
          event.preventDefault();
          if (!accountId || !memberId || !amount || !particulars.trim()) return;
          posting.mutate({ account_id: accountId, member_profile_id: memberId, direction, amount, particulars: particulars.trim(), external_reference: externalReference.trim() });
        }}>
          {postingError && <div className="sm:col-span-2 lg:col-span-3"><NmErrorBanner message={postingError} /></div>}
          <label className="text-xs font-semibold text-muted-foreground">Account<NmSelect value={accountId} onChange={(event) => setAccountId(event.target.value)} className="mt-1"><option value="">Select account</option>{optionalAccounts.map((account) => <option key={account.id} value={account.id}>{account.name}</option>)}</NmSelect></label>
          <label className="text-xs font-semibold text-muted-foreground">Member<NmSelect value={memberId} onChange={(event) => setMemberId(event.target.value)} className="mt-1"><option value="">Select member</option>{(members.data ?? []).filter((member) => member.profile).map((member) => <option key={member.profile!.id} value={member.profile!.id}>{member.user.full_name}</option>)}</NmSelect></label>
          <label className="text-xs font-semibold text-muted-foreground">Movement<NmSelect value={direction} onChange={(event) => setDirection(event.target.value as "received" | "withdrawn")} className="mt-1"><option value="received">Received</option><option value="withdrawn">Withdrawn</option></NmSelect></label>
          <label className="text-xs font-semibold text-muted-foreground">Amount<NmInput type="number" min="0.01" step="0.01" value={amount} onChange={(event) => setAmount(event.target.value)} className="mt-1" /></label>
          <label className="text-xs font-semibold text-muted-foreground">Particulars<NmInput value={particulars} onChange={(event) => setParticulars(event.target.value)} placeholder="What was this transaction for?" className="mt-1" /></label>
          <label className="text-xs font-semibold text-muted-foreground">External receipt / bank reference<NmInput value={externalReference} onChange={(event) => setExternalReference(event.target.value)} placeholder="Optional" className="mt-1" /></label>
          <div className="sm:col-span-2 lg:col-span-3"><button type="submit" disabled={posting.isPending || !accountId || !memberId || !amount || !particulars.trim()} className="rounded-xl bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{posting.isPending ? "Recording…" : "Record transaction"}</button><span className="ml-3 text-xs text-muted-foreground">A CoopLedger receipt reference is generated automatically.</span></div>
        </form>
      </details>}

      <section className="nm-raised-lg rounded-3xl overflow-hidden">
        <div className="p-4 border-b border-border">
          <NmInput icon={Search} type="search" placeholder="Search reference, member, or particulars…" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} className="py-2.5 max-w-xl" />
        </div>
        {list.isError || accounts.isError ? <div className="p-4"><NmErrorBanner message="Could not load ledger entries or account settings. Try again shortly." /></div> : null}
        {list.isLoading || accounts.isLoading ? <div className="p-4 flex flex-col gap-3">{Array.from({ length: 5 }).map((_, index) => <Skeleton key={index} className="h-12 w-full rounded-xl" />)}</div> : rows.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center py-14 gap-3"><div className="w-16 h-16 rounded-2xl nm-inset flex items-center justify-center"><Inbox className="w-8 h-8 text-muted-foreground/60" /></div><p className="text-sm font-bold text-foreground">{search ? "No entries match your search." : "No ledger entries yet."}</p></div>
        ) : (
          <div className="overflow-x-auto">
            <Table className="min-w-max">
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead rowSpan={2} className="align-bottom">Date</TableHead>
                  <TableHead rowSpan={2} className="align-bottom">Receipt / reference no.</TableHead>
                  {!memberView && <TableHead rowSpan={2} className="align-bottom">Member</TableHead>}
                  <TableHead rowSpan={2} className="align-bottom min-w-56">Particulars</TableHead>
                  {activeAccounts.map((account) => <TableHead key={account.id} colSpan={3} className="text-center border-l border-border">{account.name}</TableHead>)}
                </TableRow>
                <TableRow className="hover:bg-transparent">
                  {activeAccounts.flatMap((account) => ["Received", "Withdrawn", "Balance"].map((label) => <TableHead key={`${account.id}-${label}`} className="text-right border-l border-border/50">{label}</TableHead>))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row) => <TableRow key={row.id}>
                  <TableCell className="whitespace-nowrap text-xs text-muted-foreground">{date(row.posted_at)}</TableCell>
                  <TableCell className="font-mono text-xs font-semibold text-foreground whitespace-nowrap" title={row.external_reference ? `External reference: ${row.external_reference}` : undefined}>
                    <span>{row.reference_number}</span>{row.external_reference && <span className="block mt-1 font-sans font-normal text-muted-foreground">External: {row.external_reference}</span>}
                  </TableCell>
                  {!memberView && <TableCell className="whitespace-nowrap text-sm">{row.member_name || "—"}</TableCell>}
                  <TableCell className="min-w-56"><div className="text-sm text-foreground">{row.description}</div><div className="mt-1"><LedgerEventBadge type={row.event_type} /></div></TableCell>
                  {activeAccounts.flatMap((account) => {
                    const match = row.account === account.id;
                    return [
                      <TableCell key={`${account.id}-in`} className={cn("text-right whitespace-nowrap text-sm border-l border-border/50", match && Number(row.account_received) > 0 && "font-semibold text-success")}>{match ? money(row.account_received) : "—"}</TableCell>,
                      <TableCell key={`${account.id}-out`} className={cn("text-right whitespace-nowrap text-sm", match && Number(row.account_withdrawn) > 0 && "font-semibold text-destructive")}>{match ? money(row.account_withdrawn) : "—"}</TableCell>,
                      <TableCell key={`${account.id}-balance`} className={cn("text-right whitespace-nowrap text-sm", match && "font-semibold text-foreground")}>{match ? money(row.account_balance_after) : "—"}</TableCell>,
                    ];
                  })}
                </TableRow>)}
              </TableBody>
            </Table>
          </div>
        )}
        {!list.isLoading && total > 0 && <div className="flex items-center justify-between px-4 py-3 border-t border-border"><p className="text-xs text-muted-foreground">Page {page} · {total} entries</p><div className="flex gap-2"><button type="button" disabled={!list.data?.previous} onClick={() => setPage((value) => value - 1)} className="nm-chip rounded-xl px-3 py-1.5 text-xs font-semibold disabled:opacity-40">Previous</button><button type="button" disabled={!list.data?.next} onClick={() => setPage((value) => value + 1)} className="nm-chip rounded-xl px-3 py-1.5 text-xs font-semibold disabled:opacity-40">Next</button></div></div>}
      </section>
      <div className="flex items-center gap-5 text-xs text-muted-foreground flex-wrap"><span className="inline-flex items-center gap-1.5"><TrendingUp className="w-3.5 h-3.5 text-success" />Money received</span><span className="inline-flex items-center gap-1.5"><TrendingDown className="w-3.5 h-3.5 text-destructive" />Money withdrawn</span></div>
    </div>
  );
}
