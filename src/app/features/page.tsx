import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Bell,
  BookOpenCheck,
  CircleDollarSign,
  FileSpreadsheet,
  Landmark,
  LockKeyhole,
  PiggyBank,
  ReceiptText,
  Settings2,
  UsersRound,
} from "lucide-react";
import { PublicSiteShell, PublicHero } from "@/components/app/landing/PublicSiteShell";
import { Reveal } from "@/components/motion/Reveal";

export const metadata: Metadata = {
  title: "Features for cooperative operations",
  description: "Explore CoopLedger features for contribution cycles, payment claims, payroll schedules, loans, guarantors, configurable ledgers, shares, notifications, and society access.",
  alternates: { canonical: "/features" },
  openGraph: { title: "CoopLedger features", description: "See how CoopLedger supports members, executives, and society administrators." },
};

const FEATURES = [
  { id: "contributions", icon: PiggyBank, title: "Contribution plans and cycles", label: "For members and officers", description: "Society officers configure contribution plans and create cycles with expected entries for active members. They can review due, partial, missed, and confirmed statuses, and members can see their own history.", benefit: "Keep expected amounts and recorded activity together for each cycle." },
  { id: "claims", icon: ReceiptText, title: "Member payment claims", label: "Member report · officer review", description: "A member can report a payment against an eligible contribution entry, add a payment reference and note, and upload a receipt. An authorized officer reviews the claim and confirms or rejects it; submitted claims are not treated as confirmed funds.", benefit: "Give members a clear way to report an off-platform payment and give officers a review queue." },
  { id: "payroll", icon: FileSpreadsheet, title: "Payroll deduction schedules", label: "For executives and bursary workflows", description: "Authorized officers generate a schedule from the configured monthly obligations and export it as CSV or Excel for their society’s payroll or bursary process. CoopLedger does not submit payroll instructions or move money.", benefit: "Prepare a consistent file for the people who process deductions." },
  { id: "loans", icon: Landmark, title: "Loan products and applications", label: "Member application · officer decision", description: "Loan products can define limits, terms, interest settings, and eligibility rules. Members can check eligibility, view a repayment estimate, and submit an application. The configured rules determine requirements and whether a request follows an automatic or officer-review path.", benefit: "Keep the product requirements and application record connected." },
  { id: "guarantors", icon: UsersRound, title: "Guarantor requests", label: "Member and guarantor", description: "Applicants choose guarantors where a product requires them. The requested people receive an in-app request and can confirm or decline. The application displays this status so the requirement can be followed before a decision.", benefit: "Make a required response visible as part of the application." },
  { id: "ledger", icon: BookOpenCheck, title: "Configurable financial ledgers", label: "Personal and society views", description: "Society administrators configure the ledger accounts that fit their cooperative, such as savings, loans, shares, land, or special deposits. Accounts can be active or inactive and marked for member visibility. Posted activity carries a reference when one is supplied.", benefit: "Use the account categories your society actually maintains, without requiring every society to have the same set." },
  { id: "shares", icon: CircleDollarSign, title: "Share products and dividends", label: "Member participation · officer management", description: "A society can configure share products, members can subscribe, and officers can record payments. Authorized officers can prepare dividend declarations, review entitlements, and record payment status.", benefit: "Keep share participation and dividend records with the society’s other financial activity." },
  { id: "access", icon: LockKeyhole, title: "Role-based society access", label: "Members, committee, executive, admin", description: "Membership roles shape the available screens and actions. Members use personal views; the standard committee role has read access to financials, loans, and reports; executives handle operational work; society administrators manage access and configuration.", benefit: "Make responsibilities clearer and limit actions to permitted roles." },
  { id: "society-settings", icon: Settings2, title: "Society setup and settings", label: "Society and platform administrators", description: "Set society details and branding, configure business rules, and manage the society’s onboarding and operating settings. Platform administrators can manage multiple societies from the platform console.", benefit: "Support different cooperative setups while keeping each society’s configuration distinct." },
  { id: "members", icon: UsersRound, title: "Member records and roles", label: "Society administrators", description: "Manage members and membership status, update role assignments, and keep member access connected to the correct society. Members can maintain their own profile details in their account.", benefit: "Keep member access and society responsibilities in one administrative workspace." },
  { id: "notifications", icon: Bell, title: "In-app notifications", label: "Members and officers", description: "Surface activity such as loan decisions, guarantor requests, and contribution or cycle updates through in-app notifications.", benefit: "Bring a relevant next step into the account where the work happens." },
  { id: "reports", icon: BookOpenCheck, title: "Dashboards and reports", label: "Executives, committee, and administrators", description: "Review role-appropriate dashboards, financial summaries, and reports. Platform administrators also have platform-level views of cooperative organizations.", benefit: "Give each role a practical summary of the work and records it is permitted to see." },
];

export default function FeaturesPage() {
  return <PublicSiteShell>
    <main>
      <PublicHero eyebrow="CoopLedger features" title="One place for member activity and cooperative operations." description="Explore the records, review steps, and exports that support contribution cycles, loan workflows, shares, and society-specific financial accounts." secondaryHref="/how-it-works" secondaryLabel="See how it works" />
      <section className="landing-section bg-white"><div className="landing-container"><div className="public-feature-grid">{FEATURES.map(({ id, icon: Icon, title, label, description, benefit }, index) => <Reveal as="article" variant="fade-up" direction="center" once duration={0.55} delay={(index % 2) * 0.07} className="public-feature-detail" id={id} key={id}><span className="public-feature-detail-icon"><Icon aria-hidden="true" /></span><p className="public-feature-label">{label}</p><h2>{title}</h2><p>{description}</p><div className="public-feature-benefit"><strong>Why it helps</strong><span>{benefit}</span></div></Reveal>)}</div></div></section>
      <section className="landing-section landing-features"><div className="landing-container public-feature-note"><Reveal variant="fade-up" direction="center" once duration={0.55}><div><p className="landing-section-eyebrow">A note about configured features</p><h2 className="landing-section-title text-left">Your cooperative decides which accounts and rules apply.</h2><p className="landing-section-copy text-left">CoopLedger supports configurable society rules and ledger accounts. That does not mean every listed account or product is active in every society. Ask your administrator what your cooperative has enabled.</p></div></Reveal><Link className="public-text-link" href="/use-cases#society-admin">See society setup examples <ArrowRight aria-hidden="true" /></Link></div></section>
    </main>
  </PublicSiteShell>;
}
