import type { Metadata } from "next";
import { LedgerExplorer } from "@/components/app/contributions/LedgerExplorer";

export const metadata: Metadata = { title: "My Financial Ledger" };

export default function MemberLedgerPage() {
  return (
    <div className="executive-page executive-ledger-route">
      <header className="executive-page-heading">
        <div>
          <p className="executive-page-eyebrow">My finances</p>
          <h1>Financial ledger</h1>
          <p>Your account-by-account transaction history and receipt references.</p>
        </div>
      </header>
      <LedgerExplorer memberView />
    </div>
  );
}
