import { cn } from "@/lib/utils";
import { AppHomeLink } from "@/components/layouts/AppHomeLink";
import { ProductLogo } from "@/components/layouts/ProductBrand";

export function LandingBrand({ footer = false }: { footer?: boolean }) {
  return (
    <AppHomeLink
      className={cn(footer ? "landing-footer-brand" : "landing-brand")}
      ariaLabel="CoopLedger home"
    >
      <ProductLogo className={footer ? "landing-product-logo is-footer" : "landing-product-logo"} />
    </AppHomeLink>
  );
}
