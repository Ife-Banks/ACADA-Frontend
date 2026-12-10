import { cn } from "@/lib/utils";
import { AppHomeLink } from "@/components/layouts/AppHomeLink";

export function LandingBrand({ footer = false }: { footer?: boolean }) {
  return (
    <AppHomeLink
      className={cn(footer ? "landing-footer-brand" : "landing-brand")}
      ariaLabel="CoopLedger home"
    >
      <span className="landing-logo-mark" aria-hidden="true">C</span>
      <span>CoopLedger <small>COOPERATIVE</small></span>
    </AppHomeLink>
  );
}
