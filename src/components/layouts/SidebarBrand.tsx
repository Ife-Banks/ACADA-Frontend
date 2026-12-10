import { AppHomeLink } from "./AppHomeLink";

interface Props {
  subtitle?: string;
}

export function SidebarBrand({ subtitle }: Props) {
  return (
    <div className="px-5 py-5 border-b border-white/10">
      <AppHomeLink className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-brand-primary flex items-center justify-center shrink-0">
          <span className="text-white font-bold text-sm">C</span>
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
