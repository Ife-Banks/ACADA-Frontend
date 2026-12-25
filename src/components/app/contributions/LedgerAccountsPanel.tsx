"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Check, Plus, Wallet } from "lucide-react";
import { createLedgerAccount, updateLedgerAccount } from "@/lib/api/contributions";
import { useLedgerAccounts } from "@/hooks/useContributions";
import { qk } from "@/lib/query-keys";
import { NmErrorBanner, NmInput } from "@/components/app/shared/NmField";

export function LedgerAccountsPanel() {
  const queryClient = useQueryClient();
  const accounts = useLedgerAccounts();
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const refresh = () => queryClient.invalidateQueries({ queryKey: qk.contributions.ledgerAccounts });
  const create = useMutation({
    mutationFn: () => createLedgerAccount({ name: name.trim(), is_active: true, member_visible: true }),
    onSuccess: () => { setName(""); setError(""); void refresh(); },
    onError: (cause) => setError(cause instanceof Error ? cause.message : "Could not create account."),
  });
  const toggle = useMutation({
    mutationFn: ({ id, ...changes }: { id: string; is_active: boolean; member_visible?: boolean }) => updateLedgerAccount(id, changes),
    onSuccess: () => { setError(""); void refresh(); },
    onError: (cause) => setError(cause instanceof Error ? cause.message : "Could not update account."),
  });

  return (
    <section className="flex flex-col gap-5">
      <div>
        <h2 className="text-lg font-bold text-foreground">Ledger accounts</h2>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">Choose which account columns this cooperative uses. Savings, loans, and share investments are linked to their workflows. Enable optional accounts or add a custom one for your society.</p>
      </div>
      {error && <NmErrorBanner message={error} />}
      {accounts.isError && <NmErrorBanner message="Could not load ledger accounts." />}
      <div className="grid gap-3">
        {(accounts.data ?? []).map((account) => <article key={account.id} className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-center">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-primary/8 text-brand-primary"><Wallet className="h-5 w-5" /></span>
          <div className="min-w-0 flex-1"><h3 className="font-semibold text-foreground">{account.name}</h3><p className="mt-0.5 text-xs text-muted-foreground">{account.is_system ? "Standard account" : "Custom account"} · {account.member_visible ? "Visible to members" : "Executive only"}</p></div>
          <div className="flex flex-wrap gap-2">
            {account.is_system && ["savings", "loans", "share_investments"].includes(account.category) ? <span className="inline-flex min-w-28 items-center justify-center rounded-xl border border-border px-3 py-2 text-sm font-semibold text-muted-foreground">Required</span> : <button type="button" aria-pressed={account.is_active} onClick={() => toggle.mutate({ id: account.id, is_active: !account.is_active })} disabled={toggle.isPending} className={`inline-flex min-w-28 items-center justify-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold transition-colors ${account.is_active ? "border-brand-primary/20 bg-brand-primary/8 text-brand-primary" : "border-border text-muted-foreground hover:bg-muted"}`}><Check className={`h-4 w-4 ${account.is_active ? "" : "opacity-30"}`} />{account.is_active ? "Enabled" : "Enable"}</button>}
            <button type="button" onClick={() => toggle.mutate({ id: account.id, is_active: account.is_active, member_visible: !account.member_visible })} disabled={toggle.isPending} className="rounded-xl border border-border px-3 py-2 text-sm font-semibold text-muted-foreground hover:bg-muted">{account.member_visible ? "Hide from members" : "Show to members"}</button>
          </div>
        </article>)}
      </div>
      <form className="flex flex-col gap-3 rounded-2xl border border-border bg-muted/40 p-4 sm:flex-row sm:items-end" onSubmit={(event) => { event.preventDefault(); if (name.trim()) create.mutate(); }}>
        <div className="flex-1"><label className="mb-1.5 block text-sm font-semibold text-foreground">Add a custom account</label><NmInput value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Building fund" maxLength={100} /></div>
        <button type="submit" disabled={!name.trim() || create.isPending} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand-primary px-4 text-sm font-semibold text-white disabled:opacity-50"><Plus className="h-4 w-4" />{create.isPending ? "Adding…" : "Add account"}</button>
      </form>
      <p className="text-xs text-muted-foreground">Turning an account off hides its columns from the ledger. Its past transactions remain preserved and visible again if you re-enable it.</p>
    </section>
  );
}
