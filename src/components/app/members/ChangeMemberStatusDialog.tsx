"use client";

/**
 * Screen 35 — Change Member Status Dialog
 *
 * Used on the Member Detail page by SOCIETY_ADMIN.
 * Handles three transitions:
 *   pending  → active    (approve)
 *   active   → suspended (suspend)
 *   suspended→ active    (reactivate)
 *   any      → removed   (remove — destructive)
 *
 * Calls PATCH /members/{id}/status/
 */

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  CheckCircle2,
  PauseCircle,
  PlayCircle,
  Trash2,
  AlertTriangle,
  Check,
  UserRound,
} from "lucide-react";
import { toast } from "@/lib/action-feedback";
import { NmDialog } from "@/components/app/shared/NmDialog";
import { NmField, NmTextarea, NmErrorBanner } from "@/components/app/shared/NmField";
import { updateMemberStatus } from "@/lib/api/members";
import { qk } from "@/lib/query-keys";
import type { Member, MembershipStatus } from "@/lib/types";
import { ApiError } from "@/lib/api/client";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";

/* ─── Available actions per current status ─────────────────────── */

type StatusAction = {
  targetStatus: "active" | "suspended" | "removed";
  label: string;
  description: string;
  icon: React.ElementType;
  variant: "primary" | "warning" | "danger";
  requiresReason: boolean;
};

function getAvailableActions(current: MembershipStatus): StatusAction[] {
  const actions: StatusAction[] = [];

  if (current === "pending" || current === "suspended") {
    actions.push({
      targetStatus: "active",
      label: current === "pending" ? "Approve membership" : "Reactivate member",
      description:
        current === "pending"
          ? "Approves the pending membership. The member gains full access."
          : "Restores access for this member.",
      icon: current === "pending" ? CheckCircle2 : PlayCircle,
      variant: "primary",
      requiresReason: false,
    });
  }

  if (current === "active") {
    actions.push({
      targetStatus: "suspended",
      label: "Suspend member",
      description:
        "Temporarily revokes access. The member's data is preserved. You can reactivate later.",
      icon: PauseCircle,
      variant: "warning",
      requiresReason: true,
    });
  }

  if (current !== "removed") {
    actions.push({
      targetStatus: "removed",
      label: "Remove member",
      description:
        "Permanently removes the membership. This cannot be undone. The user account is retained but the membership is gone.",
      icon: Trash2,
      variant: "danger",
      requiresReason: true,
    });
  }

  return actions;
}

/* ─── Component ─────────────────────────────────────────────────── */

interface Props {
  open: boolean;
  onClose: () => void;
  member: Member | null;
}

export function ChangeMemberStatusDialog({ open, onClose, member }: Props) {
  const [selectedAction, setSelectedAction] = useState<StatusAction | null>(null);
  const [reason, setReason] = useState("");
  const [serverError, setServerError] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const { tenant } = useAuth();

  const currentStatus = member?.membership_status ?? "active";
  const availableActions = getAvailableActions(currentStatus);

  const { mutate, isPending } = useMutation({
    mutationFn: () =>
      updateMemberStatus(
        member!.id,
        selectedAction!.targetStatus,
        selectedAction!.requiresReason ? reason.trim() : undefined
      ),
    onSuccess: () => {
      toast.success(
        `${member!.user.full_name}'s status updated to ${selectedAction!.targetStatus}.`,
        { duration: 4000 }
      );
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
          : "Status update failed. Please try again."
      );
      toast.error("Could not update this member's status.");
    },
  });

  function handleClose() {
    setSelectedAction(null);
    setReason("");
    setServerError(null);
    onClose();
  }

  function handleConfirm() {
    if (!selectedAction) return;
    if (selectedAction.requiresReason && !reason.trim()) return;
    mutate();
  }

  if (!member) return null;

  return (
    <NmDialog
      open={open}
      onClose={handleClose}
      title="Change Member Status"
      description={`Update the membership status for ${member.user.full_name}.`}
      confirmLabel={selectedAction?.label ?? "Choose an action"}
      onConfirm={handleConfirm}
      confirmDisabled={!selectedAction || (selectedAction.requiresReason && !reason.trim())}
      loading={isPending}
      variant={selectedAction?.variant === "danger" ? "danger" : "primary"}
      hideFooter={false}
    >
      <div className="member-change-dialog">
        {/* Current status */}
        <div className="member-change-current">
          <span className="member-change-current-icon"><UserRound aria-hidden="true" /></span>
          <div className="member-change-member-summary">
            <p>{member.user.full_name}</p>
            <span>{member.user.email}</span>
          </div>
          <span className={cn("member-change-status-pill", `is-${currentStatus}`)}>{currentStatus}</span>
        </div>

        {/* Action selector */}
        <div className="member-change-options" role="radiogroup" aria-label="Choose a membership status">
          {availableActions.map((action) => {
            const isActive = selectedAction?.targetStatus === action.targetStatus;
            const Icon = action.icon;

            return (
              <button
                key={action.targetStatus}
                type="button"
                role="radio"
                aria-checked={isActive}
                onClick={() => {
                  setSelectedAction(action);
                  setReason("");
                  setServerError(null);
                }}
                className={cn(
                  "member-change-option member-change-option-status",
                  `is-${action.variant}`,
                  isActive && "is-selected"
                )}
              >
                <span className="member-change-radio" aria-hidden="true">
                  {isActive ? <Check className="w-3 h-3" /> : <Icon className="w-4 h-4" />}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="member-change-option-label">{action.label}</p>
                  <p className="member-change-option-copy">
                    {action.description}
                  </p>
                </div>
              </button>
            );
          })}
          {availableActions.length === 0 && (
            <p className="member-change-empty">
              This membership has been removed. There are no further status actions available.
            </p>
          )}
        </div>

        {/* Reason field — shown when selected action requires one */}
        {selectedAction?.requiresReason && (
          <NmField
            label="Reason"
            hint="Required — this will be logged in the audit trail."
            required
          >
            <NmTextarea
              placeholder={
                selectedAction.targetStatus === "removed"
                  ? "Why is this member being removed?"
                  : "Why is this member being suspended?"
              }
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
            />
          </NmField>
        )}

        {/* Destructive warning */}
        {selectedAction?.targetStatus === "removed" && (
          <div
            className="nm-raised rounded-xl p-3.5 flex items-start gap-2.5"
            style={{ borderLeft: "3px solid var(--destructive)" }}
          >
            <AlertTriangle className="w-4 h-4 text-destructive shrink-0 mt-0.5" />
            <p className="text-xs text-muted-foreground leading-relaxed">
              <span className="font-semibold text-destructive">
                This action cannot be undone.
              </span>{" "}
              The user account is kept, but the membership and all associated
              access will be permanently revoked. Their contribution and loan
              history is preserved for audit purposes.
            </p>
          </div>
        )}

        {/* Requires reason warning when not yet filled */}
        {selectedAction?.requiresReason && !reason.trim() && (
          <p className="text-xs text-warning font-medium">
            A reason is required to continue.
          </p>
        )}

        {serverError && <NmErrorBanner message={serverError} />}
      </div>
    </NmDialog>
  );
}
