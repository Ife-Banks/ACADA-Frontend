import type { Metadata } from "next";
import { MyContributionsExplorer } from "@/components/app/contributions/MyContributionsExplorer";

export const metadata: Metadata = { title: "My Contributions" };

/** Executive member self-service contribution history and payment claims. */
export default function ExecutiveContributionsPage() {
  return (
    <div className="member-page member-contributions-route">
      <header className="member-page-heading">
        <div>
          <p className="member-page-eyebrow">Member self-service</p>
          <h1>My contributions</h1>
          <p>Review your balance and history, or report a payment for confirmation.</p>
        </div>
      </header>
      <MyContributionsExplorer />
    </div>
  );
}
