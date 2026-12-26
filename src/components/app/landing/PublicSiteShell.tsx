import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { LandingBrand } from "@/components/app/landing/LandingBrand";
import { LandingHeader } from "@/components/app/landing/LandingHeader";
import { Reveal } from "@/components/motion/Reveal";

export function PublicSiteShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="landing-shell min-h-screen bg-landing-bg text-landing-ink">
      <LandingHeader />
      {children}
      <footer className="public-footer">
        <div className="landing-container public-footer-grid">
          <div className="public-footer-brand">
            <LandingBrand footer />
            <p>Cooperative contributions, loans, and member records in one shared workspace.</p>
          </div>
          <nav aria-label="Product pages" className="public-footer-links">
            <strong>Product</strong>
            <Link href="/features">Features</Link>
            <Link href="/how-it-works">How it works</Link>
            <Link href="/use-cases">Use cases</Link>
          </nav>
          <nav aria-label="Account" className="public-footer-links">
            <strong>Account</strong>
            <Link href="/login">Sign in <ArrowRight aria-hidden="true" /></Link>
            <Link href="/#faq">FAQs</Link>
          </nav>
        </div>
        <div className="landing-container public-footer-bottom">
          <span>© {new Date().getFullYear()} CoopLedger</span>
          <span>Payroll schedules support society processes; CoopLedger does not move funds.</span>
        </div>
      </footer>
    </div>
  );
}

export function PublicEyebrow({ children }: { children: React.ReactNode }) {
  return <p className="landing-section-eyebrow">{children}</p>;
}

export function PublicHero({
  eyebrow,
  title,
  description,
  secondaryHref = "/features",
  secondaryLabel = "Explore features",
}: {
  eyebrow: string;
  title: string;
  description: string;
  secondaryHref?: string;
  secondaryLabel?: string;
}) {
  return (
    <section className="public-page-hero">
      <div className="landing-container public-page-hero-inner">
        <Reveal as="div" variant="fade-up" direction="center" once duration={0.55} className="public-hero-copy">
          <PublicEyebrow>{eyebrow}</PublicEyebrow>
          <h1>{title}</h1>
          <p>{description}</p>
        </Reveal>
        <Reveal as="div" variant="fade-up" direction="center" once duration={0.55} delay={0.1} className="public-page-hero-actions">
          <Link className="landing-button landing-button-primary" href="/login"><span className="landing-button-label">Sign in to your society <ArrowRight aria-hidden="true" /></span></Link>
          <Link className="landing-button landing-button-secondary" href={secondaryHref}><span className="landing-button-label">{secondaryLabel}</span></Link>
        </Reveal>
      </div>
    </section>
  );
}
