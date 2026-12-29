"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { LandingBrand } from "./LandingBrand";
import { CreateAccountCTA } from "./CreateAccountCTA";
import { MobileMenuButton } from "./MobileMenuButton";
import { LANDING_NAV } from "./landingNav";
import { RollingLink } from "@/components/motion/RollingLink";
import { useMagnetic } from "@/components/motion/useMagnetic";

export function LandingHeader() {
  const pathname = usePathname();
  const { ref, handlers } = useMagnetic<HTMLAnchorElement>();

  return (
    <header className="landing-header">
      <div className="landing-container flex h-[76px] items-center justify-between gap-5">
        <LandingBrand />
        <nav aria-label="Main navigation" className="hidden items-center gap-8 md:flex">
          {LANDING_NAV.map(({ label, href }) => (
            <RollingLink key={href} href={href} className="landing-nav-link" aria-current={pathname === href ? "page" : undefined}>
              {label}
            </RollingLink>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <CreateAccountCTA />
          <Link
            ref={ref}
            className="landing-header-cta hidden md:inline-flex"
            href="/login"
            data-cursor="Sign in"
            {...handlers}
          >
            <span className="landing-button-label">Sign in <ArrowUpRight className="h-4 w-4" /></span>
          </Link>
          <MobileMenuButton />
        </div>
      </div>
    </header>
  );
}
