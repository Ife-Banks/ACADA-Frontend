import type { Metadata } from "next";
import { ContributionClaimsExplorer } from "@/components/app/contributions/ContributionClaimsExplorer";

export const metadata: Metadata = { title: "Contribution Payment Reports" };

export default function ContributionClaimsPage() {
  return (
    <div className="flex flex-col gap-6">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-primary">Contributions</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">Payment reports</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">Review member-submitted contribution payments and attached receipts.</p>
      </header>
      <ContributionClaimsExplorer />
    </div>
  );
}
