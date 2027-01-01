"use client";

/**
 * EditMemberProfileSheet — admin corrects a member's account and society details.
 *
 * Calls PATCH /members/{id}/. The endpoint updates shared account identity and
 * this society's tenant profile atomically.
 */

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Hash,
  Building2,
  ShieldCheck,
  CalendarDays,
  Landmark,
  HeartHandshake,
  Phone,
  Mail,
  UserRound,
  Info,
} from "lucide-react";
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
import { updateMember } from "@/lib/api/members";
import { ApiError } from "@/lib/api/client";
import { qk } from "@/lib/query-keys";
import type { Member, MemberProfile } from "@/lib/types";
import { useAuth } from "@/hooks/useAuth";

/* ─── Schema ───────────────────────────────────────────────────── */

const schema = z.object({
  first_name: z.string().trim().min(1, "Enter a first name.").max(100),
  last_name: z.string().trim().min(1, "Enter a last name.").max(100),
  email: z.string().trim().email("Enter a valid email address."),
  phone: z.string().max(32, "Phone number is too long — use international format like +234 801 234 5678."),
  member_no: z.string().optional(),
  employee_no: z.string().optional(),
  payroll_no: z.string().optional(),
  department: z.string().optional(),
  faculty: z.string().optional(),
  designation: z.string().optional(),
  employment_status: z.enum(["active", "on_leave", "retired", "terminated"]),
  date_of_birth: z.string().optional(),
  next_of_kin_name: z.string().optional(),
  next_of_kin_phone: z.string().max(32, "Phone number is too long — use international format like +234 801 234 5678.").optional(),
  bank_name: z.string().optional(),
  bank_account_no: z.string().optional(),
  joined_at: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

function toFormValue(profile: MemberProfile | null, member: Member): FormValues {
  if (!profile) {
    return {
      first_name: member.user.first_name,
      last_name: member.user.last_name,
      email: member.user.email,
      phone: member.user.phone ?? "",
      member_no: "",
      employment_status: "active",
      date_of_birth: "",
      joined_at: "",
    };
  }
  return {
    first_name: member.user.first_name,
    last_name: member.user.last_name,
    email: member.user.email,
    phone: member.user.phone ?? "",
    member_no: profile.member_no ?? "",
    employee_no: profile.employee_no ?? "",
    payroll_no: profile.payroll_no ?? "",
    department: profile.department ?? "",
    faculty: profile.faculty ?? "",
    designation: profile.designation ?? "",
    employment_status: profile.employment_status,
    date_of_birth: profile.date_of_birth ?? "",
    next_of_kin_name: profile.next_of_kin_name ?? "",
    next_of_kin_phone: profile.next_of_kin_phone ?? "",
    bank_name: profile.bank_name ?? "",
    bank_account_no: profile.bank_account_no ?? "",
    joined_at: profile.joined_at ?? "",
  };
}

/* ─── Component ─────────────────────────────────────────────────── */

interface Props {
  open: boolean;
  onClose: () => void;
  memberId: string;
  profile: MemberProfile | null;
  member: Member;
}

export function EditMemberProfileSheet({
  open,
  onClose,
  memberId,
  profile,
  member,
}: Props) {
  const [serverError, setServerError] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const { tenant } = useAuth();
  const isAcademic = tenant?.cooperative_type === "academic";
  const isWorkplace = tenant?.cooperative_type === "workplace";
  const usesEmployeeId = isAcademic || isWorkplace;
  const unitLabel = isAcademic ? "Department" : isWorkplace ? "Department / unit" : "Branch / group / unit";

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: toFormValue(profile, member),
  });

  /* Prefill whenever the sheet opens (profile may have loaded by then) */
  useEffect(() => {
    if (open) reset(toFormValue(profile, member));
  }, [open, profile, member, reset]);

  const { mutate, isPending } = useMutation({
    mutationFn: (values: FormValues) => {
      const { first_name, last_name, email, phone, ...profileValues } = values;
      return updateMember(memberId, {
        first_name,
        last_name,
        email,
        phone,
        profile: profileValues,
      });
    },
    onSuccess: () => {
      toast.success(`${member.user.full_name}'s details updated.`);
      queryClient.invalidateQueries({ queryKey: qk.members.root });
      queryClient.invalidateQueries({ queryKey: qk.members.detail(memberId) });
      queryClient.invalidateQueries({ queryKey: qk.members.profile(memberId) });
      if (tenant?.id) {
        queryClient.invalidateQueries({ queryKey: qk.tenants.onboarding(tenant.id) });
      }
      handleClose();
    },
    onError: (err) => {
      setServerError(
        err instanceof ApiError
          ? err.messages.join(" ")
          : "Could not save member details. Please try again."
      );
    },
  });

  function handleClose() {
    setServerError(null);
    onClose();
  }

  return (
    <NmSheet
      open={open}
      onClose={handleClose}
      title="Edit member details"
      description={`Correct personal and cooperative membership details for ${member.user.full_name}.`}
      width="sm:max-w-2xl"
      footer={
        <NmSubmitButton
          form="edit-profile-form"
          loading={isPending || isSubmitting}
          loadingText="Saving…"
        >
          Save changes
        </NmSubmitButton>
      }
    >
      <form
        id="edit-profile-form"
        onSubmit={handleSubmit((v) => mutate(v))}
        noValidate
        className="flex flex-col gap-5"
      >
        {serverError && <NmErrorBanner message={serverError} />}

        {/* ── Account identity ── */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3">
            Personal information
          </p>
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <NmField label="First name" error={errors.first_name?.message} required>
                <NmInput icon={UserRound} autoComplete="given-name" {...register("first_name")} />
              </NmField>
              <NmField label="Last name" error={errors.last_name?.message} required>
                <NmInput icon={UserRound} autoComplete="family-name" {...register("last_name")} />
              </NmField>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <NmField label="Email address" error={errors.email?.message} required>
                <NmInput icon={Mail} type="email" autoComplete="email" {...register("email")} />
              </NmField>
              <NmField label="Phone number" error={errors.phone?.message}>
                <NmInput icon={Phone} type="tel" maxLength={32} autoComplete="tel" placeholder="+234 801 234 5678" {...register("phone")} />
              </NmField>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 flex items-start gap-2.5">
              <Info className="h-4 w-4 mt-0.5 shrink-0 text-amber-700" />
              <p className="text-xs leading-relaxed text-amber-900">
                This email is the member&apos;s sign-in identity and is shared across any societies they belong to. Changing it updates the account everywhere.
              </p>
            </div>
          </div>
        </div>

        <NmDivider />

        {/* ── Employment & payroll ── */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3">
            {usesEmployeeId ? "Employment & payroll" : "Cooperative membership details"}
          </p>
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {usesEmployeeId ? (
                <NmField label="Employee number" error={errors.employee_no?.message}>
                  <NmInput icon={Hash} type="text" placeholder="EMP-00123" {...register("employee_no")} />
                </NmField>
              ) : (
                <NmField label="Member number" error={errors.member_no?.message}>
                  <NmInput icon={Hash} type="text" placeholder="MEM-00123" {...register("member_no")} />
                </NmField>
              )}
              {usesEmployeeId && (
                <NmField label="Payroll number" error={errors.payroll_no?.message}>
                  <NmInput icon={Hash} type="text" placeholder="PAY-00456" {...register("payroll_no")} />
                </NmField>
              )}
            </div>

            <NmField label={unitLabel} error={errors.department?.message}>
              <NmInput
                icon={Building2}
                type="text"
                placeholder={isAcademic ? "e.g. Engineering" : isWorkplace ? "e.g. Operations" : "e.g. Central branch or farming group"}
                {...register("department")}
              />
            </NmField>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {isAcademic && <NmField label="Faculty" error={errors.faculty?.message}>
                <NmInput icon={Building2} type="text" placeholder="e.g. Sciences" {...register("faculty")} />
              </NmField>}
              <NmField label={usesEmployeeId ? "Designation" : "Role / position"} error={errors.designation?.message}>
                <NmInput
                  icon={ShieldCheck}
                  type="text"
                  placeholder={isAcademic ? "e.g. Senior Lecturer" : isWorkplace ? "e.g. Manager" : "e.g. Committee chair"}
                  {...register("designation")}
                />
              </NmField>
            </div>

            {usesEmployeeId && <NmField label="Employment status" error={errors.employment_status?.message} required>
              <NmSelect {...register("employment_status")}>
                <option value="active">Active</option>
                <option value="on_leave">On leave</option>
                <option value="retired">Retired</option>
                <option value="terminated">Terminated</option>
              </NmSelect>
            </NmField>}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <NmField label="Date of birth" error={errors.date_of_birth?.message}>
                <NmInput
                  icon={CalendarDays}
                  type="date"
                  {...register("date_of_birth")}
                />
              </NmField>
              <NmField
                label="Member since"
                error={errors.joined_at?.message}
                hint="When they joined the society."
              >
                <NmInput
                  icon={CalendarDays}
                  type="date"
                  {...register("joined_at")}
                />
              </NmField>
            </div>
          </div>
        </div>

        <NmDivider />

        {/* ── Emergency & banking ── */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3">
            Emergency & banking
          </p>
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <NmField label="Next of kin" error={errors.next_of_kin_name?.message}>
                <NmInput
                  icon={HeartHandshake}
                  type="text"
                  placeholder="Full name"
                  {...register("next_of_kin_name")}
                />
              </NmField>
              <NmField label="Next of kin phone" error={errors.next_of_kin_phone?.message}>
                <NmInput
                  icon={Phone}
                  type="tel"
                  maxLength={32}
                  placeholder="+234 801 234 5678"
                  {...register("next_of_kin_phone")}
                />
              </NmField>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <NmField label="Bank name" error={errors.bank_name?.message}>
                <NmInput
                  icon={Landmark}
                  type="text"
                  placeholder="e.g. GTBank"
                  {...register("bank_name")}
                />
              </NmField>
              <NmField label="Account number" error={errors.bank_account_no?.message}>
                <NmInput
                  icon={Landmark}
                  type="text"
                  placeholder="0012345678"
                  inputMode="numeric"
                  maxLength={10}
                  {...register("bank_account_no")}
                />
              </NmField>
            </div>
          </div>
        </div>

        {/* Info tile */}
        <div className="nm-inset rounded-xl px-4 py-3 flex items-start gap-2.5">
          <span className="text-brand-primary mt-0.5 shrink-0 text-sm">ℹ</span>
          <p className="text-xs text-muted-foreground leading-relaxed">
            These details feed payroll deduction schedules and loan guarantee
            checks. Only society officers can edit them.
          </p>
        </div>
      </form>
    </NmSheet>
  );
}
