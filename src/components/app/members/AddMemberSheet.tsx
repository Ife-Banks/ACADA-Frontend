"use client";

/**
 * Screen 33 — Add Member (slide-over sheet)
 *
 * Used on the Members list page by SOCIETY_ADMIN.
 * Creates a new user + pending membership via POST /members/
 *
 * Fields: first name, last name, email, phone (optional),
 *         employee no (optional), department (optional).
 * The backend creates the user record and sets the membership
 * status to "pending" — the admin then approves separately.
 */

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { User, Mail, Phone, Hash, Building2, CalendarDays } from "lucide-react";
import { toast } from "@/lib/action-feedback";
import { NmSheet } from "@/components/app/shared/NmSheet";
import {
  NmField,
  NmInput,
  NmSelect,
  NmErrorBanner,
  NmSubmitButton,
  NmDivider,
} from "@/components/app/shared/NmField";
import { createMember } from "@/lib/api/members";
import { ApiError } from "@/lib/api/client";
import { qk } from "@/lib/query-keys";
import { useAuth } from "@/hooks/useAuth";
import { useState } from "react";

/* ─── Schema ───────────────────────────────────────────────────── */

const schema = z.object({
  first_name:   z.string().min(1, "First name is required"),
  last_name:    z.string().min(1, "Last name is required"),
  email:        z.string().min(1, "Email is required").email("Enter a valid email"),
  phone:        z.string().max(32, "Phone number is too long — use international format like +234 801 234 5678.").optional(),
  member_no:    z.string().optional(),
  employee_no:  z.string().optional(),
  department:   z.string().optional(),
  contribution_start_mode: z.enum(["society_default", "joining_month", "next_month"]),
});

type FormValues = z.infer<typeof schema>;

/* ─── Component ─────────────────────────────────────────────────── */

interface Props {
  open: boolean;
  onClose: () => void;
}

export function AddMemberSheet({ open, onClose }: Props) {
  const [serverError, setServerError] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const { tenant } = useAuth();
  const isAcademic = tenant?.cooperative_type === "academic";
  const isWorkplace = tenant?.cooperative_type === "workplace";
  const usesEmployeeId = isAcademic || isWorkplace;
  const unitLabel = isAcademic ? "Department" : isWorkplace ? "Department / unit" : "Branch / group / unit";
  const unitPlaceholder = isAcademic ? "e.g. Engineering" : isWorkplace ? "e.g. Operations" : "e.g. Central branch or farming group";

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { contribution_start_mode: "society_default" },
  });

  const { mutate, isPending } = useMutation({
    mutationFn: createMember,
    onSuccess: (member) => {
      toast.success(`${member.user.full_name} added to the society.`);
      queryClient.invalidateQueries({ queryKey: qk.members.root });
      handleClose();
    },
    onError: (err) => {
      setServerError(
        err instanceof ApiError
          ? err.messages.join(" ")
          : "Failed to add member. Please try again."
      );
    },
  });

  function handleClose() {
    reset({ contribution_start_mode: "society_default" });
    setServerError(null);
    onClose();
  }

  return (
    <NmSheet
      open={open}
      onClose={handleClose}
      title="Add New Member"
      description="Creates an active membership. The member will receive an invitation email with a temporary password and a one-time link to set their permanent password."
      footer={
        <NmSubmitButton
          form="add-member-form"
          loading={isPending}
          loadingText="Adding member…"
        >
          Add member
        </NmSubmitButton>
      }
    >
      <form
        id="add-member-form"
        onSubmit={handleSubmit((v) => mutate(v))}
        noValidate
        className="flex flex-col gap-5"
      >
        {serverError && <NmErrorBanner message={serverError} />}

        {/* ── Personal info ── */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3">
            Personal information
          </p>
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-4">
              <NmField
                label="First name"
                error={errors.first_name?.message}
                required
              >
                <NmInput
                  icon={User}
                  type="text"
                  placeholder="Ade"
                  autoComplete="given-name"
                  error={!!errors.first_name}
                  {...register("first_name")}
                />
              </NmField>

              <NmField
                label="Last name"
                error={errors.last_name?.message}
                required
              >
                <NmInput
                  icon={User}
                  type="text"
                  placeholder="Balogun"
                  autoComplete="family-name"
                  error={!!errors.last_name}
                  {...register("last_name")}
                />
              </NmField>
            </div>

            <NmField
              label="Email address"
              error={errors.email?.message}
              required
              hint="An email may belong to several societies. The member will choose this society with its code when signing in."
            >
              <NmInput
                icon={Mail}
                type="email"
                placeholder="ade.balogun@example.com"
                autoComplete="email"
                error={!!errors.email}
                {...register("email")}
              />
            </NmField>

            <NmField
              label="Phone number"
              error={errors.phone?.message}
              hint="Optional — used for SMS notifications."
            >
              <NmInput
                icon={Phone}
                type="tel"
                maxLength={32}
                placeholder="+234 801 234 5678"
                autoComplete="tel"
                {...register("phone")}
              />
            </NmField>
          </div>
        </div>

        <NmDivider />

        <NmField
          label="Contribution start"
          hint="The member is expected to pay the full monthly amount from the selected period. If the current cycle is already processing or closed, a joining-month start moves to next month."
        >
          <NmSelect icon={CalendarDays} {...register("contribution_start_mode")}>
            <option value="society_default">Use society default</option>
            <option value="joining_month">Month the member joins</option>
            <option value="next_month">Month after the member joins</option>
          </NmSelect>
        </NmField>

        {/* ── Cooperative-specific member details ── */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3">
            {usesEmployeeId ? "Employment details" : "Cooperative membership details"}{" "}
            <span className="normal-case font-normal text-muted-foreground/70">
              (optional — can be added later via profile)
            </span>
          </p>
          <div className="flex flex-col gap-4">
            {usesEmployeeId ? (
              <NmField label="Employee number" error={errors.employee_no?.message}>
                <NmInput
                  icon={Hash}
                  type="text"
                  placeholder="e.g. EMP-00123"
                  {...register("employee_no")}
                />
              </NmField>
            ) : (
              <NmField label="Member number" error={errors.member_no?.message}>
                <NmInput
                  icon={Hash}
                  type="text"
                  placeholder="e.g. MEM-00123"
                  {...register("member_no")}
                />
              </NmField>
            )}

            <NmField label={unitLabel} error={errors.department?.message}>
              <NmInput
                icon={Building2}
                type="text"
                placeholder={unitPlaceholder}
                {...register("department")}
              />
            </NmField>
          </div>
        </div>

        {/* Info tile */}
        <div
          className="nm-inset rounded-xl px-4 py-3 flex items-start gap-2.5"
        >
          <span className="text-brand-primary mt-0.5 shrink-0 text-sm">ℹ</span>
          <p className="text-xs text-muted-foreground leading-relaxed">
            An invitation email will be sent with a temporary password and a
            one-time link to set a permanent password. The membership is
            created <span className="font-semibold text-foreground">active</span> —
            they can sign in once they&apos;ve set their permanent password.
          </p>
        </div>
      </form>
    </NmSheet>
  );
}
