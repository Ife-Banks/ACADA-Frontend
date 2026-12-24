"use client";

/**
 * Screen 34 — Change Member Role Dialog
 *
 * Used on the Member Detail page by SOCIETY_ADMIN.
 * Shows the current role and a list of available roles.
 * Calls PUT /members/{id}/role/
 *
 * Roles (from backend):
 *   MEMBER, COMMITTEE_MEMBER, EXECUTIVE, SOCIETY_ADMIN
 * (SUPER_ADMIN is platform-only — not changeable here)
 */

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Check, ShieldCheck, UserRound } from "lucide-react";
import { toast } from "@/lib/action-feedback";
import { NmDialog } from "@/components/app/shared/NmDialog";
import { NmErrorBanner } from "@/components/app/shared/NmField";
import { updateMemberRole } from "@/lib/api/members";
import { qk } from "@/lib/query-keys";
import type { Member, UserRole } from "@/lib/types";
import { ApiError } from "@/lib/api/client";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";

/* ─── Role definitions ─────────────────────────────────────────── */

const ROLES: Array<{
  code: Exclude<UserRole, "SUPER_ADMIN">;
  name: string;
  description: string;
}> = [
  {
    code: "MEMBER",
    name: "Member",
    description: "Own contributions, own loans, own notifications only.",
  },
  {
    code: "COMMITTEE_MEMBER",
    name: "Committee Member",
    description: "Read-only access to financials and loan applications.",
  },
  {
    code: "EXECUTIVE",
    name: "Executive / Treasurer",
    description:
      "Manage cycles, schedules, loan approvals, and the financial ledger.",
  },
  {
    code: "SOCIETY_ADMIN",
    name: "President / Society Admin",
    description:
      "Full access — members, roles, settings, and all executive features.",
  },
];

/* ─── Component ─────────────────────────────────────────────────── */

interface Props {
  open: boolean;
  onClose: () => void;
  member: Member | null;
}

export function ChangeMemberRoleDialog({ open, onClose, member }: Props) {
  const currentRole = member?.role.code as Exclude<UserRole, "SUPER_ADMIN"> | undefined;
  const [selected, setSelected] = useState<Exclude<UserRole, "SUPER_ADMIN"> | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const { tenant } = useAuth();

  const effectiveSelected = selected ?? currentRole ?? null;

  const { mutate, isPending } = useMutation({
    mutationFn: () => updateMemberRole(member!.id, effectiveSelected!),
    onSuccess: () => {
      const roleName =
        ROLES.find((r) => r.code === effectiveSelected)?.name ?? effectiveSelected;
      toast.success(`${member!.user.full_name}'s role updated to ${roleName}.`);
      queryClient.invalidateQueries({ queryKey: qk.members.root });
      if (tenant?.id) {
        queryClient.invalidateQueries({ queryKey: qk.tenants.onboarding(tenant.id) });
      }
      handleClose();
    },
    onError: (err) => {
      setServerError(
        err instanceof ApiError
          ? err.messages[0]
          : "Role update failed. Please try again."
      );
      toast.error("Could not update this member's role.");
    },
  });

  function handleClose() {
    setSelected(null);
    setServerError(null);
    onClose();
  }

  const hasChanged = effectiveSelected !== currentRole;

  if (!member) return null;

  return (
    <NmDialog
      open={open}
      onClose={handleClose}
      title="Change Role"
      description={`Update the role for ${member.user.full_name}.`}
      confirmLabel="Save changes"
      onConfirm={() => mutate()}
      confirmDisabled={!hasChanged}
      loading={isPending}
      variant="primary"
      hideFooter={false}
    >
      <div className="member-change-dialog">
        {/* Current role indicator */}
        <div className="member-change-current">
          <span className="member-change-current-icon"><UserRound aria-hidden="true" /></span>
          <div>
            <p>Current access</p>
            <strong>{ROLES.find((r) => r.code === currentRole)?.name ?? currentRole}</strong>
          </div>
          <ShieldCheck aria-hidden="true" className="member-change-current-shield" />
        </div>

        {/* Role selector */}
        <div className="member-change-options" role="radiogroup" aria-label="Choose a member role">
          {ROLES.map((role) => {
            const isActive = effectiveSelected === role.code;
            const isCurrent = currentRole === role.code;

            return (
              <button
                key={role.code}
                type="button"
                onClick={() => setSelected(role.code)}
                role="radio"
                aria-checked={isActive}
                className={cn(
                  "member-change-option",
                  isActive && "is-selected"
                )}
              >
                {/* Selection indicator */}
                <span className="member-change-radio" aria-hidden="true">
                  {isActive && <Check className="w-3 h-3" />}
                </span>

                <div className="flex-1 min-w-0">
                  <div className="member-change-option-heading">
                    <p
                      className={cn(
                        "text-sm font-semibold transition-colors",
                        isActive ? "text-brand-primary" : "text-foreground"
                      )}
                    >
                      {role.name}
                    </p>
                    {isCurrent && (
                      <span className="member-change-current-tag">
                        current
                      </span>
                    )}
                  </div>
                  <p className="member-change-option-copy">
                    {role.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Change warning */}
        {hasChanged && effectiveSelected === "SOCIETY_ADMIN" && (
          <div className="member-change-warning">
            <span className="text-warning text-sm shrink-0">⚠</span>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Granting{" "}
              <span className="font-semibold text-foreground">
                President / Society Admin
              </span>{" "}
              gives full control over all society data including other
              members&apos; records.
            </p>
          </div>
        )}

        {serverError && <NmErrorBanner message={serverError} />}
      </div>
    </NmDialog>
  );
}
