import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowDownToLine,
  ArrowRight,
  Bell,
  BookOpenCheck,
  Check,
  CircleDollarSign,
  FileSpreadsheet,
  Landmark,
  LockKeyhole,
  PiggyBank,
  ReceiptText,
  UsersRound,
} from "lucide-react";
import { LandingButton } from "@/components/app/landing/LandingButton";
import { LandingSectionTitle } from "@/components/app/landing/LandingSectionTitle";
import { PublicSiteShell } from "@/components/app/landing/PublicSiteShell";
import { Reveal } from "@/components/motion/Reveal";

export const metadata: Metadata = {
  title: "Cooperative savings, loans, and records in one place",
  description: "CoopLedger helps cooperative teams manage member contributions, payroll deduction schedules, loan applications, and individual financial ledgers.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "CoopLedger — Cooperative records, made clearer",
    description: "Keep cooperative contributions, loan activity, payroll schedules, and member records organized in one place.",
    url: "/",
  },
};

const FEATURES = [
  { title: "Contribution cycles", description: "Set up a cycle with each member’s expected amount, then review the entries that are due, paid, partial, or missed.", icon: PiggyBank, href: "/features#contributions" },
  { title: "Member payment claims", description: "Members can report a payment with a reference and receipt. An authorized officer reviews it before the contribution is confirmed.", icon: ReceiptText, href: "/features#claims" },
  { title: "Loan applications and guarantors", description: "Members check eligibility, view an estimate, apply, and request guarantor confirmation. Officers manage decisions and loan records.", icon: Landmark, href: "/features#loans" },
  { title: "Payroll deduction schedules", description: "Prepare and export a schedule for bursary processing, including the monthly obligations configured for the society.", icon: FileSpreadsheet, href: "/features#payroll" },
  { title: "Member financial ledgers", description: "Follow confirmed activity by the account types enabled for your cooperative, with transaction references where recorded.", icon: BookOpenCheck, href: "/features#ledger" },
  { title: "Shares and dividends", description: "Configure share products, manage subscriptions, and record dividend declarations and payment status.", icon: CircleDollarSign, href: "/features#shares" },
];

const FAQ = [
  { question: "Does CoopLedger collect or transfer members’ money?", answer: "No. It organizes cooperative records and payroll deduction schedules. The cooperative and its payment or payroll process remain responsible for receiving and moving funds; officers record or confirm the activity in CoopLedger." },
  { question: "Can members see their own contribution history?", answer: "Yes. Members can review their contributions, claim statuses, loans, notifications, and the ledger accounts their society has made visible to members." },
  { question: "Can a member apply for a loan?", answer: "Yes, when the society has an active loan product. The member can check eligibility and an estimate, submit an application, and request guarantors. Product rules determine which requirements apply and the review path." },
  { question: "Do all cooperatives need the same ledger accounts?", answer: "No. Society administrators can configure the ledger accounts that fit their cooperative. Accounts can be enabled or disabled and marked for member visibility." },
  { question: "Who can join a society on CoopLedger?", answer: "A society administrator invites or registers members and assigns their society role. Visitors should use the sign-in or invitation flow provided by their cooperative." },
  { question: "Does CoopLedger publish pricing or offer self-service society sign-up?", answer: "Public pricing and independent society sign-up are not currently published on this website. Ask your society administrator about access and onboarding." },
];

function ProductPreview() {
  return (
    <div className="landing-preview-wrap" role="group" aria-label="Illustrative CoopLedger member dashboard preview">
      <div className="landing-preview-glow" aria-hidden="true" />
      <div className="landing-preview-card">
        <div className="flex items-center justify-between border-b border-landing-line px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="landing-mini-mark" aria-hidden="true">C</div>
            <div><p className="text-sm font-semibold text-landing-ink">Member overview</p><p className="mt-0.5 text-xs text-landing-muted">Illustrative records</p></div>
          </div>
          <span className="landing-preview-status"><span /> Account active</span>
        </div>
        <div className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div><p className="text-xs font-medium text-landing-muted">Confirmed contributions</p><p className="mt-2 text-3xl font-semibold tracking-tight text-landing-ink sm:text-4xl">₦128,500</p><p className="mt-2 text-xs text-landing-muted">Example total from recorded activity</p></div>
            <span className="landing-preview-icon"><PiggyBank className="h-4 w-4" /></span>
          </div>
          <div className="mt-7 rounded-2xl bg-landing-wash px-4 py-4 sm:px-5">
            <div className="flex items-center justify-between"><div><p className="text-xs font-semibold text-landing-ink">Recent activity</p><p className="mt-1 text-[11px] text-landing-muted">Example transaction history</p></div><span className="text-[11px] font-medium text-landing-muted">This cycle</span></div>
            <div className="public-preview-list">
              <div><span className="public-preview-dot is-confirmed"><Check aria-hidden="true" /></span><span><strong>Contribution</strong><small>Confirmed · CL-2606-014</small></span><b>₦25,000</b></div>
              <div><span className="public-preview-dot"><FileSpreadsheet aria-hidden="true" /></span><span><strong>Loan deduction</strong><small>Schedule prepared · CL-2606-008</small></span><b>₦12,500</b></div>
              <div><span className="public-preview-dot"><Bell aria-hidden="true" /></span><span><strong>Payment claim</strong><small>Awaiting officer review</small></span><b>Pending</b></div>
            </div>
          </div>
          <p className="public-preview-disclaimer">Fictional names and amounts. Preview only; no live account data.</p>
        </div>
      </div>
      <div className="landing-preview-note"><span className="landing-note-icon"><Check className="h-4 w-4" /></span><span><strong>Member view</strong><small>Personal financial activity</small></span></div>
    </div>
  );
}

export default function LandingPage() {
  return (
    <PublicSiteShell>
      <main>
        <section className="landing-hero relative overflow-hidden">
          <div className="landing-hero-grid" aria-hidden="true" />
          <div className="landing-container relative grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1fr_0.94fr] lg:gap-10 lg:py-24">
            <div className="relative z-10 max-w-2xl">
              <Reveal variant="fade-down" direction="center" once><p className="landing-eyebrow">Cooperative finances, made clearer</p></Reveal>
              <Reveal as="h1" className="landing-hero-title" variant="fade-up" direction="center" once delay={0.08}>Keep cooperative finances <em className="landing-hero-accent">clear and connected.</em></Reveal>
              <Reveal variant="appear" direction="center" once><p className="landing-hero-copy">Keep member contributions, loan applications, payroll deduction schedules, and financial ledgers organized in one place. Officers manage the work; members can follow their own records.</p></Reveal>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row"><LandingButton href="/login" variant="primary" cursorLabel="Sign in">Sign in to your cooperative <ArrowRight className="h-4 w-4" /></LandingButton><LandingButton href="/how-it-works" variant="secondary" cursorLabel="Learn">See how it works</LandingButton></div>
              <div className="landing-hero-proof"><span className="public-hero-proof-icon"><UsersRound aria-hidden="true" /></span><p><strong>One shared record, different responsibilities</strong><span>Member self-service · officer review · society administration</span></p></div>
            </div>
            <Reveal variant="zoom-settle" direction="right" once parallax className="lg:pl-2"><ProductPreview /></Reveal>
          </div>
          <div className="landing-hero-bottom" aria-hidden="true" />
        </section>

        <section className="landing-section bg-white">
          <div className="landing-container"><LandingSectionTitle eyebrow="The everyday work" title="Keep the record beside the decision." description="Cooperative officers coordinate contributions, loans, and payroll deductions. Members need a reliable view of what has been recorded and what still needs attention." />
            <div className="public-problem-grid">
              <article><span>01</span><h3>Expected and received amounts get separated</h3><p>A contribution cycle keeps the amount due beside its confirmation status, so officers can review the difference.</p></article>
              <article><span>02</span><h3>Members have to ask where a payment stands</h3><p>Members can review their own confirmed history and submit a payment claim with a reference or receipt for review.</p></article>
              <article><span>03</span><h3>Loan requests depend on several people</h3><p>Eligibility, guarantor responses, and officer decisions are kept with the application so its next step is visible.</p></article>
            </div>
          </div>
        </section>

        <section id="workflow" className="landing-section landing-features">
          <div className="landing-container"><LandingSectionTitle eyebrow="A monthly operating rhythm" title="From expected deduction to member record" description="CoopLedger organizes each step. A person still handles the actual payroll or bank process and confirms what was received." />
            <div className="mt-12 grid gap-5 md:grid-cols-3 lg:mt-14" data-reveal-grid>
              {[
                { number: "01", title: "Prepare the cycle", copy: "An authorized officer creates a contribution cycle and reviews the expected member entries.", icon: PiggyBank },
                { number: "02", title: "Share the schedule", copy: "Generate and export the society’s deduction schedule for its bursary or payroll process.", icon: FileSpreadsheet },
                { number: "03", title: "Review and confirm", copy: "Officers confirm received amounts or review member payment claims. Confirmed activity updates the relevant ledger.", icon: Check },
              ].map(({ number, title, copy, icon: Icon }, index) => <Reveal variant="fade-up" direction="center" once duration={0.55} delay={(index % 3) * 0.06} key={number} className="landing-card-cell"><article className="landing-step-card"><div className="flex items-center justify-between"><span className="landing-step-number">{number}</span><span className="landing-step-icon"><Icon className="h-5 w-5" /></span></div><h3>{title}</h3><p>{copy}</p></article></Reveal>)}
            </div>
            <div className="public-inline-link"><Link href="/how-it-works">Explore contribution, loan, and payroll workflows <ArrowRight aria-hidden="true" /></Link></div>
          </div>
        </section>

        <section id="features" className="landing-section">
          <div className="landing-container"><LandingSectionTitle eyebrow="What your team can do" title="Connected workflows for cooperative finance" description="Use the records and tools that match your society’s way of working, from member activity to officer review." />
            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" data-reveal-grid>
              {FEATURES.map(({ title, description, icon: Icon, href }, index) => <Reveal variant="fade-up" direction="center" once duration={0.55} delay={(index % 3) * 0.06} key={title} className="landing-card-cell"><article className="landing-feature-card h-full"><span className="landing-feature-icon"><Icon className="h-5 w-5" /></span><div><h3>{title}</h3><p>{description}</p><Link className="public-card-link" href={href}>Learn more <ArrowRight aria-hidden="true" /></Link></div></article></Reveal>)}
            </div>
            <div className="public-inline-link"><Link href="/features">Explore all features <ArrowRight aria-hidden="true" /></Link></div>
          </div>
        </section>

        <section id="roles" className="landing-section bg-white">
          <div className="landing-container grid gap-10 lg:grid-cols-[0.78fr_1.22fr] lg:items-start lg:gap-16">
            <div><p className="landing-section-eyebrow">Clear roles. Shared trust.</p><h2 className="landing-section-title text-left">A useful view for each part of the cooperative.</h2><p className="landing-section-copy text-left">Access is assigned in the society. What someone can see or do depends on their role and, in some workflows, their specific permissions.</p><div className="landing-security-note"><LockKeyhole className="h-5 w-5 shrink-0" /><span>Society data and actions are scoped by the account’s membership and access rules.</span></div><LandingButton href="/use-cases#roles" variant="secondary" className="mt-7">See role-based examples <ArrowRight className="h-4 w-4" /></LandingButton></div>
            <div className="public-role-cards">
              {[
                ["Member", "Review personal contributions and visible ledger accounts, submit payment claims, apply for loans, respond to guarantor requests, and manage notifications."],
                ["Executive", "Prepare cycles and schedules, confirm contribution entries, review payment claims and loan applications, and view society financial records."],
                ["Committee member", "View financial summaries, reports, and loan information. The standard committee role is read-only."],
                ["Society administrator", "Manage member access and roles, society settings, products, and the society’s operational configuration."],
                ["Platform administrator", "Manage cooperative organizations and platform-level operations across societies."],
              ].map(([role, copy], i) => <article className="public-role-card" key={role}><span className="public-role-number">0{i + 1}</span><div><h3>{role}</h3><p>{copy}</p></div></article>)}
            </div>
          </div>
        </section>

        <section className="landing-section landing-features">
          <div className="landing-container"><LandingSectionTitle eyebrow="In everyday use" title="Built around the work people already do" description="The product connects records and approvals while leaving payroll, payment collection, and society decisions with the people responsible for them." />
            <div className="public-usecase-grid">
              <article><span className="public-case-icon"><ArrowDownToLine aria-hidden="true" /></span><p className="public-case-role">Treasurer · Monthly cycle</p><h3>Prepare a deduction file</h3><p>Create expected entries, generate the schedule, export it for bursary processing, and confirm the amounts reported back.</p></article>
              <article><span className="public-case-icon"><Landmark aria-hidden="true" /></span><p className="public-case-role">Member · Loan request</p><h3>Follow the requirements</h3><p>Check product eligibility, see an estimate, submit an application, and ask eligible guarantors to confirm.</p></article>
              <article><span className="public-case-icon"><BookOpenCheck aria-hidden="true" /></span><p className="public-case-role">Officer · Society records</p><h3>Review activity across accounts</h3><p>See the society ledger by configured account and use references to help identify individual entries.</p></article>
            </div>
            <div className="public-inline-link"><Link href="/use-cases">See practical use cases <ArrowRight aria-hidden="true" /></Link></div>
          </div>
        </section>

        <section className="landing-section bg-white">
          <div className="landing-container public-trust-layout"><div><p className="landing-section-eyebrow">Designed for accountable operations</p><h2 className="landing-section-title text-left">Clear responsibility at every step.</h2><p className="landing-section-copy text-left">CoopLedger provides role-specific access and society-scoped records. Critical actions such as loan decisions, role changes, and exports can be recorded in the application audit log.</p></div><div className="public-trust-points"><p><Check aria-hidden="true" /><span><strong>Society-scoped workspaces</strong><small>Member and operational records are connected to the relevant cooperative.</small></span></p><p><Check aria-hidden="true" /><span><strong>Officer-reviewed financial updates</strong><small>Reported payments are claims until an authorized officer reviews them.</small></span></p><p><Check aria-hidden="true" /><span><strong>Payroll remains an external process</strong><small>CoopLedger prepares and tracks schedules; it does not itself transfer funds.</small></span></p></div></div>
        </section>

        <section id="faq" className="landing-section landing-features">
          <div className="landing-container"><LandingSectionTitle eyebrow="Questions, answered" title="What to know before signing in" description="A few practical details about how CoopLedger fits into your cooperative’s process." />
            <div className="public-faq-list">{FAQ.map(({ question, answer }) => <details key={question}><summary>{question}<span aria-hidden="true">+</span></summary><p>{answer}</p></details>)}</div>
          </div>
        </section>

        <section className="landing-cta-section"><div className="landing-container"><Reveal variant="fade-up" direction="center" once><div className="landing-cta-panel"><div className="landing-cta-orbit" aria-hidden="true" /><div className="relative z-10 max-w-2xl"><p className="landing-cta-eyebrow">Already part of a cooperative?</p><h2>Sign in and pick up where your society works.</h2><p>Use the account and society details provided by your cooperative administrator.</p><div className="mt-8 flex flex-col gap-3 sm:flex-row"><LandingButton href="/login" variant="light" cursorLabel="Sign in">Sign in to your society <ArrowRight className="h-4 w-4" /></LandingButton></div></div><div className="landing-cta-mark" aria-hidden="true"><UsersRound className="h-24 w-24" strokeWidth={1} /></div></div></Reveal></div></section>
      </main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "SoftwareApplication", name: "CoopLedger", applicationCategory: "BusinessApplication", operatingSystem: "Web", description: "Cooperative contributions, loan applications, payroll deduction schedules, and financial records." }) }} />
    </PublicSiteShell>
  );
}
