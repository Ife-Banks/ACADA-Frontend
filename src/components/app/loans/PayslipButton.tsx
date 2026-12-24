"use client";

/**
 * PayslipButton — opens an application's uploaded payslip in a new tab.
 *
 * The payslip endpoint requires the access token, so the file is fetched as
 * an authenticated Blob and shown via an object URL rather than a plain link.
 */

import { useState } from "react";
import { FileText, Loader2 } from "lucide-react";
import { getLoanPayslip } from "@/lib/api/loans";
import { ApiError } from "@/lib/api/client";
import { toast } from "@/lib/action-feedback";

interface Props {
  applicationId: string;
  /** Benchmark shown alongside, e.g. the society's retained-salary ratio. */
  benchmark?: string | null;
  className?: string;
}

export function PayslipButton({ applicationId, benchmark, className }: Props) {
  const [loading, setLoading] = useState(false);

  async function open() {
    setLoading(true);
    try {
      const blob = await getLoanPayslip(applicationId);
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank", "noopener");
      // Revoke shortly after — the new tab has already started loading it.
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (err) {
      toast.error(
        err instanceof ApiError
          ? err.messages[0]
          : "Could not open the payslip. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  const pct = benchmark ? Math.round(Number(benchmark) * 10000) / 100 : null;

  return (
    <button
      type="button"
      onClick={open}
      disabled={loading}
      className={
        className ??
        "nm-chip inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-brand-primary disabled:opacity-60"
      }
    >
      {loading ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
      ) : (
        <FileText className="w-3.5 h-3.5" />
      )}
      View payslip
      {pct !== null && Number.isFinite(pct) && (
        <span className="text-muted-foreground font-normal">
          · keep ≥{pct}% of salary
        </span>
      )}
    </button>
  );
}
