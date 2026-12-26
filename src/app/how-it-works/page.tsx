import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, FileSpreadsheet, Landmark, ReceiptText, UsersRound } from "lucide-react";
import { PublicSiteShell, PublicHero } from "@/components/app/landing/PublicSiteShell";
import { Reveal } from "@/components/motion/Reveal";

export const metadata: Metadata = {
  title: "How CoopLedger works",
  description: "Understand the contribution, payment claim, payroll schedule, and loan application workflows in CoopLedger, including where officers review activity.",
  alternates: { canonical: "/how-it-works" },
  openGraph: { title: "How CoopLedger works", description: "Follow the day-to-day workflows used by members and cooperative officers." },
};

const contribution = [
  ["Set up a cycle", "An executive or society administrator creates a contribution cycle and its expected entries for active members."],
  ["Prepare a schedule", "Authorized officers generate and export a schedule for the society’s bursary or payroll team to process."],
  ["Report or confirm payments", "Officers record received amounts. A member can also submit a claim with a reference or receipt for an officer to review."],
  ["Keep the record current", "When an entry is confirmed, the relevant member and society financial records reflect the posted activity. Unconfirmed claims remain under review."],
];

const loan = [
  ["Choose an available product", "The member checks the product’s eligibility rules and may enter an amount or term to see a quote."],
  ["Submit the application", "The member supplies the requested details. Eligibility requirements and minimum or maximum amounts depend on the selected product."],
  ["Request guarantor responses", "Where required, the applicant selects guarantors. Each requested guarantor responds in their own account."],
  ["Resolve the decision", "Configured rules may automatically approve an application that meets the society’s threshold; other cases go to an authorized officer to approve or reject."],
  ["Follow the loan record", "Approved applications become loan records with a repayment schedule. Payroll schedules can include configured amounts due; money collection and transfer remain the society’s process."],
];

export default function HowItWorksPage() {
  return <PublicSiteShell>
    <main>
      <PublicHero eyebrow="How it works" title="Clear steps, with people in control." description="CoopLedger connects the records around cooperative work. Officers still review payments and make decisions, and the society continues to run payroll and receive funds through its own process." secondaryHref="/features" secondaryLabel="Explore all features" />
      <section className="landing-section bg-white"><div className="landing-container"><Reveal variant="fade-up" direction="center" once duration={0.55} className="public-workflow-heading"><div><p className="landing-section-eyebrow">Workflow 01 · Contributions</p><h2 className="landing-section-title text-left">From monthly expectation to confirmed entry.</h2><p className="landing-section-copy text-left">A contribution cycle is a working record. The schedule helps the cooperative process deductions, and an officer confirms what was received.</p></div><span className="public-workflow-icon"><FileSpreadsheet aria-hidden="true" /></span></Reveal>
        <ol className="public-workflow-list">{contribution.map(([title, copy], index) => <Reveal as="li" variant="fade-up" direction="center" once duration={0.5} delay={(index % 3) * 0.06} key={title}><span className="public-workflow-index">0{index + 1}</span><div><h3>{title}</h3><p>{copy}</p></div></Reveal>)}</ol>
        <Reveal variant="fade-up" direction="center" once duration={0.5} className="public-workflow-callout"><ReceiptText aria-hidden="true" /><p><strong>When a member pays outside payroll</strong><span>They can report a contribution payment and attach a receipt or reference. It becomes part of the confirmed contribution record after an authorized officer reviews it.</span></p></Reveal>
      </div></section>
      <section className="landing-section landing-features"><div className="landing-container"><Reveal variant="fade-up" direction="center" once duration={0.55} className="public-workflow-heading"><div><p className="landing-section-eyebrow">Workflow 02 · Loans</p><h2 className="landing-section-title text-left">An application that shows what it needs next.</h2><p className="landing-section-copy text-left">Product rules, guarantor responses, and officer decisions all contribute to the path a request follows.</p></div><span className="public-workflow-icon"><Landmark aria-hidden="true" /></span></Reveal>
        <ol className="public-workflow-list">{loan.map(([title, copy], index) => <Reveal as="li" variant="fade-up" direction="center" once duration={0.5} delay={(index % 3) * 0.06} key={title}><span className="public-workflow-index">0{index + 1}</span><div><h3>{title}</h3><p>{copy}</p></div></Reveal>)}</ol>
      </div></section>
      <section className="landing-section bg-white"><div className="landing-container"><Reveal variant="fade-up" direction="center" once duration={0.55}><p className="landing-section-eyebrow">Workflow 03 · Society setup</p><h2 className="landing-section-title text-left">Configure the records your cooperative uses.</h2><p className="landing-section-copy text-left">The society administrator completes setup, invites or manages members, configures products and rules, and decides which financial ledger accounts are active and visible to members.</p></Reveal>
        <div className="public-setup-flow">{[["01", "Set society details", "Configure the society profile, financial settings, and business rules."], ["02", "Prepare member access", "Manage member records and assign society roles for the right workspace."], ["03", "Choose the ledger structure", "Enable account types that apply to this cooperative and set member visibility."], ["04", "Begin operations", "Set up products and plans, then create cycles and use the relevant workflows."]].map(([number, title, copy], index) => <Reveal as="article" variant="fade-up" direction="center" once duration={0.5} delay={(index % 4) * 0.06} key={number}><span>{number}</span><h3>{title}</h3><p>{copy}</p></Reveal>)}</div>
      </div></section>
      <section className="landing-section landing-features"><div className="landing-container public-workflow-roles"><div><p className="landing-section-eyebrow">Who does each part?</p><h2 className="landing-section-title text-left">Work stays with the responsible role.</h2><p className="landing-section-copy text-left">A clear separation between member self-service and officer review helps people see which actions belong to them.</p></div><div className="public-workflow-role-list"><p><UsersRound aria-hidden="true" /><span><strong>Members</strong><small>Review their records, make applications, submit payment claims, and respond to guarantor requests.</small></span></p><p><Check aria-hidden="true" /><span><strong>Executives</strong><small>Prepare cycles and schedules, confirm contribution entries, and handle loan reviews and financial operations.</small></span></p><p><FileSpreadsheet aria-hidden="true" /><span><strong>Society administrators</strong><small>Manage roles, member access, products, rules, and the society’s account setup.</small></span></p></div></div>
        <div className="landing-container public-inline-link"><Link href="/use-cases">View examples by role <ArrowRight aria-hidden="true" /></Link></div>
      </section>
      <section className="landing-section bg-white"><div className="landing-container public-workflow-note"><p><strong>CoopLedger records and organizes the process.</strong> It does not automatically deduct salaries, receive bank transfers, or move money between accounts. The cooperative remains responsible for its payment and payroll operations.</p></div></section>
    </main>
  </PublicSiteShell>;
}
