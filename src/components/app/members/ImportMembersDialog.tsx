"use client";

/**
 * ImportMembersDialog — bulk-invite members from a CSV.
 *
 * POST /members/import/ (multipart). Expected columns:
 *   email, first_name, last_name            (required)
 *   phone, role_code, member_no, employee_no, payroll_no, department, faculty, designation,
 *   contribution_start_mode (optional: society_default, joining_month, next_month)
 *
 * Each row goes through the same invite flow as "Add member" — new accounts
 * get a temporary password and a set-password email.
 */

import { useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/action-feedback";
import { FileUp, FileText, AlertTriangle, CheckCircle2, Download } from "lucide-react";
import { NmDialog } from "@/components/app/shared/NmDialog";
import { NmErrorBanner } from "@/components/app/shared/NmField";
import { importMembersCsv, type MemberImportResult } from "@/lib/api/members";
import { qk } from "@/lib/query-keys";
import { ApiError } from "@/lib/api/client";

const REQUIRED_COLUMNS = "email, first_name, last_name";
const OPTIONAL_COLUMNS =
  "phone, role_code, member_no, employee_no, payroll_no, department, faculty, designation, contribution_start_mode";

interface Props {
  open: boolean;
  onClose: () => void;
  purpose?: "members" | "executives";
}

export function ImportMembersDialog({ open, onClose, purpose = "members" }: Props) {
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
        const people = purpose === "executives" ? "officer" : "member";
        toast.success(`Added ${data.successful_rows} ${people}${data.successful_rows === 1 ? "" : "s"} and sent invitations.`);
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
      className="platform-dialog import-members-dialog max-w-xl"
      open={open}
      onClose={handleClose}
      title={purpose === "executives" ? "Invite your executive team" : "Import members from CSV"}
      description={
        purpose === "executives"
          ? "Upload your officers with the correct role codes. Each valid row creates an account and sends an invitation email."
          : "Each valid row creates an account and sends an invitation email, same as adding a member manually."
      }
      confirmLabel={
        isPending
          ? "Importing…"
          : purpose === "executives"
            ? "Import and invite officers"
            : "Import and invite members"
      }
      onConfirm={() => file && mutate(file)}
      loading={isPending}
      confirmDisabled={!file || isPending}
    >
      <div className="flex flex-col gap-4">
        <div className="import-guide">
          <div className="import-guide-required">
            <p className="import-guide-title">Required CSV columns</p>
            <code>{REQUIRED_COLUMNS}</code>
            <p>One person per row · up to 500 rows per file</p>
          </div>
          <a href={purpose === "executives" ? "/executive-team-template.csv" : "/member-template.csv"} download className="import-template-link">
            <Download aria-hidden="true" /> Download {purpose === "executives" ? "executive team" : "member"} CSV template
          </a>
          <details className="import-guide-details" open={purpose === "executives" ? true : undefined}>
            <summary>Optional fields, roles and example data</summary>
            <div className="import-guide-details-content">
              <div>
                <p className="import-guide-label">Optional columns</p>
                <code>{OPTIONAL_COLUMNS}</code>
                <p className="mt-1">Omit <code>role_code</code> to add someone as a standard member.</p>
              </div>
              <div>
                <p className="import-guide-title">Application roles</p>
                <ul className="import-role-list">
                  <li><code>EXECUTIVE</code><span>Manages cycles, schedules, loan approvals and the financial ledger.</span></li>
                  <li><code>COMMITTEE_MEMBER</code><span>Read-only access to financial and loan information.</span></li>
                  <li><code>MEMBER</code><span>Standard cooperative member. This is the default if role_code is omitted.</span></li>
                  <li><code>SOCIETY_ADMIN</code><span>Manages society setup, members and settings. Reserve for society administrators.</span></li>
                  <li><code>SUPER_ADMIN</code><span>Platform-only role; it cannot be assigned through a society import.</span></li>
                </ul>
              </div>
              <div className="import-guide-example">
                <p className="import-guide-title">Example {purpose === "executives" ? "executive" : "member"} row</p>
                <code>{purpose === "executives"
                  ? "ada.okafor@example.com,Ada,Okafor,+2348012345678,EXECUTIVE,EMP001,PAY001,Finance,Administration,Treasurer"
                  : "ada.okafor@example.com,Ada,Okafor,+2348012345678,MEMBER,EMP001,PAY001,Finance,Administration,Member"}</code>
              </div>
              <p className="import-guide-footnote">Keep the first line as the header and replace the sample name and email address before importing.</p>
            </div>
          </details>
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
