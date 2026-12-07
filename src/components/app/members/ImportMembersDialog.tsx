"use client";

/**
 * ImportMembersDialog — bulk-invite members from a CSV.
 *
 * POST /members/import/ (multipart). Expected columns:
 *   email, first_name, last_name            (required)
 *   phone, role_code, employee_no, payroll_no, department, faculty, designation
 *
 * Each row goes through the same invite flow as "Add member" — new accounts
 * get a temporary password and a set-password email.
 */

import { useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { FileUp, FileText, AlertTriangle, CheckCircle2 } from "lucide-react";
import { NmDialog } from "@/components/app/shared/NmDialog";
import { NmErrorBanner } from "@/components/app/shared/NmField";
import { importMembersCsv, type MemberImportResult } from "@/lib/api/members";
import { qk } from "@/lib/query-keys";
import { ApiError } from "@/lib/api/client";

const REQUIRED_COLUMNS = "email, first_name, last_name";
const OPTIONAL_COLUMNS =
  "phone, role_code, employee_no, payroll_no, department, faculty, designation";

interface Props {
  open: boolean;
  onClose: () => void;
}

export function ImportMembersDialog({ open, onClose }: Props) {
  const queryClient = useQueryClient();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<MemberImportResult | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const { mutate, isPending } = useMutation({
    mutationFn: (f: File) => importMembersCsv(f),
    onSuccess: (data) => {
      setResult(data);
      queryClient.invalidateQueries({ queryKey: qk.members.all });
      if (data.failed_rows === 0) {
        toast.success(`Imported ${data.successful_rows} member${data.successful_rows === 1 ? "" : "s"}.`);
      } else {
        toast.warning(
          `${data.successful_rows} imported, ${data.failed_rows} failed — see details below.`
        );
      }
    },
    onError: (err) => {
      setServerError(
        err instanceof ApiError
          ? err.messages.join(" ")
          : "Import failed. Please try again."
      );
    },
  });

  function reset() {
    setFile(null);
    setResult(null);
    setServerError(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  function handleClose() {
    reset();
    onClose();
  }

  return (
    <NmDialog
      className="platform-dialog"
      open={open}
      onClose={handleClose}
      title="Import members from CSV"
      description="Each row creates an account and sends an invitation email, same as adding a member manually."
      confirmLabel={isPending ? "Importing…" : "Import"}
      onConfirm={() => file && mutate(file)}
      loading={isPending}
      confirmDisabled={!file || isPending}
    >
      <div className="flex flex-col gap-4">
        <div className="nm-inset rounded-xl px-4 py-3 text-xs text-muted-foreground leading-relaxed">
          <p className="font-semibold text-foreground mb-1">Required columns</p>
          <p className="font-mono">{REQUIRED_COLUMNS}</p>
          <p className="font-semibold text-foreground mt-2 mb-1">Optional columns</p>
          <p className="font-mono">{OPTIONAL_COLUMNS}</p>
          <p className="mt-2">
            role_code defaults to MEMBER. Up to 500 rows per file.
          </p>
        </div>

        <label className="flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border px-4 py-8 cursor-pointer hover:border-brand-primary/50 transition-colors">
          <input
            ref={inputRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => {
              setFile(e.target.files?.[0] ?? null);
              setResult(null);
              setServerError(null);
            }}
          />
          {file ? (
            <>
              <FileText className="w-8 h-8 text-brand-primary" />
              <p className="text-sm font-semibold text-foreground">{file.name}</p>
              <p className="text-xs text-muted-foreground">
                {(file.size / 1024).toFixed(1)} KB — click to choose a different file
              </p>
            </>
          ) : (
            <>
              <FileUp className="w-8 h-8 text-muted-foreground" />
              <p className="text-sm font-semibold text-foreground">
                Choose a CSV file
              </p>
              <p className="text-xs text-muted-foreground">
                First row must be the header
              </p>
            </>
          )}
        </label>

        {result && (
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2 text-sm">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span className="font-semibold text-foreground">
                {result.successful_rows} imported
              </span>
              {result.failed_rows > 0 && (
                <>
                  <AlertTriangle className="w-4 h-4 text-amber-500 ml-2" />
                  <span className="font-semibold text-foreground">
                    {result.failed_rows} failed
                  </span>
                </>
              )}
            </div>
            {result.errors.length > 0 && (
              <div className="nm-inset rounded-xl p-3 max-h-40 overflow-y-auto">
                <ul className="text-xs text-muted-foreground space-y-1">
                  {result.errors.slice(0, 20).map((e, i) => (
                    <li key={i}>
                      Row {e.row}
                      {e.email ? ` (${e.email})` : ""}: {e.error}
                    </li>
                  ))}
                  {result.errors.length > 20 && (
                    <li>…and {result.errors.length - 20} more</li>
                  )}
                </ul>
              </div>
            )}
          </div>
        )}

        {serverError && <NmErrorBanner message={serverError} />}
      </div>
    </NmDialog>
  );
}
