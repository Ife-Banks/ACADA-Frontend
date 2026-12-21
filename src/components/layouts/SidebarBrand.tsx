import { AppHomeLink } from "./AppHomeLink";
import { ProductMark } from "./ProductBrand";

interface Props {
  subtitle?: string;
}

export function SidebarBrand({ subtitle }: Props) {
  return (
    <div className="px-5 py-5 border-b border-white/10">
      <AppHomeLink className="flex items-center gap-3">
        <div className="sidebar-brand-mark shrink-0">
          <ProductMark size={27} />
        </div>
        <div>
          <p className="text-white font-semibold text-sm leading-tight">
            CoopLedger
          </p>
          {subtitle && (
            <p className="text-sidebar-fg/60 text-xs leading-tight">{subtitle}</p>
          )}
        </div>
      </AppHomeLink>
    </div>
  );
}
