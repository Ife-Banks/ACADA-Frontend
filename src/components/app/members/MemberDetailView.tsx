"use client";

/**
 * MemberDetailView — the admin member detail page.
 *
 * Data (real API calls):
 *   GET /members/{id}/       → member (user, role, status, approval info)
 *   GET /members/{id}/profile/ → tenant profile (employment, payroll, NOK, bank)
 *
 * Renders an identity card, an employment & payroll card, a membership
 * card (role/status/approval), and role/status management for SOCIETY_ADMIN.
 */

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  Mail,
  Phone,
  CalendarDays,
  Building2,
  Hash,
  Layers,
  ShieldCheck,
  UserCog,
  KeyRound,
  HeartHandshake,
  Landmark,
  PencilLine,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useMember, useMemberProfile } from "@/hooks/useMembers";
import type { Member } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { NmErrorBanner } from "@/components/app/shared/NmField";
import { StatusBadge, RoleBadge } from "./MemberBadges";
import { ChangeMemberRoleDialog } from "./ChangeMemberRoleDialog";
import { ChangeMemberStatusDialog } from "./ChangeMemberStatusDialog";
import { EditMemberProfileSheet } from "./EditMemberProfileSheet";

/* ─── Helpers ───────────────────────────────────────────────────── */

function initialsOf(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function formatDate(value?: string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function DetailRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="w-9 h-9 rounded-xl border border-border bg-muted/40 flex items-center justify-center shrink-0">
        <Icon className="w-4 h-4 text-brand-primary" />
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
          {label}
        </p>
        <p className="text-sm text-foreground font-medium break-words">{value || "—"}</p>
      </div>
    </div>
  );
}

function Card({
  title,
  icon: Icon,
  action,
  className,
  children,
}: {
  title: string;
  icon: React.ElementType;
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn("rounded-2xl border border-border bg-card shadow-sm p-5 sm:p-6 flex flex-col gap-5", className)}
      style={{ animation: "var(--animate-fade-up)", animationDelay: "120ms" }}
    >
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl border border-border bg-muted/40 flex items-center justify-center">
            <Icon className="w-4 h-4 text-brand-primary" />
          </div>
          <h3 className="text-sm font-bold text-foreground">{title}</h3>
        </div>
        {action}
      </header>
      {children}
    </div>
  );
}

/* ─── Main component ────────────────────────────────────────────── */

export function MemberDetailView({
  memberId,
  initialEditProfile = false,
}: {
  memberId: string;
  initialEditProfile?: boolean;
}) {
  const { hasRole, tenant } = useAuth();
  const isAcademic = tenant?.cooperative_type === "academic";
  const usesEmployeeId = isAcademic || tenant?.cooperative_type === "workplace";
  const canManage = hasRole("SOCIETY_ADMIN");

  const [roleMember, setRoleMember] = useState<Member | null>(null);
  const [statusMember, setStatusMember] = useState<Member | null>(null);
  const [editProfileOpen, setEditProfileOpen] = useState(initialEditProfile);

  const member = useMember(memberId);
  const profile = useMemberProfile(memberId);

  const memberData = member.data;
  const profileData = profile.data;

  const initials = useMemo(
    () => (memberData ? initialsOf(memberData.user.full_name) : ""),
    [memberData]
  );

  if (member.isError) {
    return (
      <div className="flex flex-col gap-6">
        <BackLink />
        <NmErrorBanner message="Could not load this member. Check your connection and refresh." />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <BackLink />

      {/* ── Header ── */}
      {!memberData ? (
        <div className="rounded-2xl border border-border bg-card shadow-sm p-5 sm:p-6 flex items-center gap-4">
          <Skeleton className="h-16 w-16 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-5 w-1/3" />
            <Skeleton className="h-4 w-1/4" />
          </div>
        </div>
      ) : (
        <div
          className="rounded-2xl border border-border bg-card shadow-sm p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4"
          style={{ animation: "var(--animate-fade-up)" }}
        >
          <Avatar className="h-16 w-16 shrink-0">
            <AvatarFallback className="bg-brand-primary text-white text-lg font-semibold">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground mb-1">Member record</p>
            <h2 className="text-xl sm:text-2xl font-bold text-foreground truncate">
              {memberData.user.full_name}
            </h2>
            <p className="text-sm text-muted-foreground truncate">{memberData.user.email}</p>
            <div className="flex flex-wrap gap-2 mt-3">
              <RoleBadge role={memberData.role.code} />
              <StatusBadge status={memberData.membership_status} />
            </div>
          </div>
          {canManage && (
            <div className="grid grid-cols-1 min-[420px]:grid-cols-3 sm:flex sm:flex-wrap items-stretch gap-2 shrink-0 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setEditProfileOpen(true)}
                disabled={profile.isLoading || profile.isError}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-brand-primary/20 bg-brand-primary/5 text-brand-primary text-sm font-semibold px-3 py-2.5 hover:bg-brand-primary/10 disabled:opacity-50 transition-colors sm:whitespace-nowrap"
              >
                <PencilLine className="w-4 h-4" />
                Edit member
              </button>
              <button
                type="button"
                onClick={() => setRoleMember(memberData)}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-primary text-white text-sm font-semibold px-3 py-2.5 hover:bg-brand-primary-hover transition-colors duration-200 sm:whitespace-nowrap"
              >
                <ShieldCheck className="w-4 h-4" />
                Change role
              </button>
              <button
                type="button"
                onClick={() => setStatusMember(memberData)}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-background text-foreground text-sm font-semibold px-3 py-2.5 hover:bg-muted/60 transition-colors sm:whitespace-nowrap"
              >
                <UserCog className="w-4 h-4" />
                Status
              </button>
            </div>
          )}
        </div>
      )}

      {/* ── Two-column body ── */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.65fr)_minmax(280px,1fr)] gap-5 sm:gap-6 items-start">
        {/* Identity + contact */}
        <Card
          title="Member details"
          icon={Layers}
        >
          {member.isLoading ? (
            <SkeletonList />
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
                <DetailRow icon={Mail} label="Email" value={memberData!.user.email} />
                <DetailRow icon={Phone} label="Phone" value={memberData!.user.phone} />
                <DetailRow
                  icon={Hash}
                  label={usesEmployeeId ? "Employee no." : "Member no."}
                  value={usesEmployeeId
                    ? profileData?.employee_no && `EMP · ${profileData.employee_no}`
                    : (profileData?.member_no || profileData?.employee_no) && `MEM · ${profileData?.member_no || profileData?.employee_no}`}
                />
                <DetailRow
                  icon={Building2}
                  label={isAcademic ? "Department" : tenant?.cooperative_type === "workplace" ? "Department / unit" : "Branch / group / unit"}
                  value={profileData?.department}
                />
                {isAcademic && <DetailRow icon={Building2} label="Faculty" value={profileData?.faculty} />}
                <DetailRow
                  icon={ShieldCheck}
                  label="Designation"
                  value={profileData?.designation}
                />
              </div>

              <div className="rounded-xl border border-border bg-muted/25 p-4 mt-2 flex flex-col gap-4">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  Additional member details (if provided)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
                  <DetailRow
                    icon={HeartHandshake}
                    label="Next of kin"
                    value={
                      profileData?.next_of_kin_name
                        ? `${profileData.next_of_kin_name} · ${profileData.next_of_kin_phone ?? ""}`
                        : undefined
                    }
                  />
                  <DetailRow
                    icon={Landmark}
                    label="Bank account"
                    value={
                      profileData?.bank_account_no
                        ? `${profileData.bank_name ?? ""} · ${profileData.bank_account_no}`
                        : undefined
                    }
                  />
                  <DetailRow
                    icon={Hash}
                    label="Payroll no."
                    value={profileData?.payroll_no}
                  />
                  <DetailRow
                    icon={CalendarDays}
                    label="Started with society"
                    value={formatDate(profileData?.joined_at)}
                  />
                  <DetailRow
                    icon={CalendarDays}
                    label="Contribution start"
                    value={formatDate(profileData?.contribution_start_date)}
                  />
                </div>
              </div>
            </>
          )}
        </Card>

        {/* Membership */}
        <Card title="Membership" icon={KeyRound} className="flex flex-col gap-5">
          {member.isLoading || !memberData ? (
            <SkeletonList />
          ) : (
            <div className="flex flex-col gap-4">
              <DetailRow icon={ShieldCheck} label="Role" value={memberData.role.name} />
              <DetailRow
                icon={UserCog}
                label="Status"
                value={<StatusBadge status={memberData.membership_status} />}
              />
              <DetailRow
                icon={CalendarDays}
                label="Member since"
                value={formatDate(memberData.created_at)}
              />
              <DetailRow
                icon={UserCog}
                label="Approved by"
                value={memberData.approved_by ?? "—"}
              />
              <DetailRow
                icon={CalendarDays}
                label="Approved at"
                value={formatDate(memberData.approved_at)}
              />
              <DetailRow
                icon={Mail}
                label="Account status"
                value={memberData.user.status}
              />
            </div>
          )}
        </Card>
      </div>

      {/* ── Dialog state (persist across member changes) ──
          Mounted only for a role that may manage members. */}
      {canManage && (
        <>
          <ChangeMemberRoleDialog
            open={!!roleMember}
            onClose={() => setRoleMember(null)}
            member={roleMember}
          />
          <ChangeMemberStatusDialog
            open={!!statusMember}
            onClose={() => setStatusMember(null)}
            member={statusMember}
          />
        </>
      )}
      {canManage && memberData && (
        <EditMemberProfileSheet
          open={editProfileOpen}
          onClose={() => setEditProfileOpen(false)}
          memberId={memberId}
          profile={profileData ?? null}
          member={memberData}
        />
      )}
    </div>
  );
}

/* ─── Small building blocks ─────────────────────────────────────── */

function BackLink() {
  return (
    <Link
      href="/admin/members"
      className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-brand-primary transition-colors w-fit"
    >
      <ChevronLeft className="w-4 h-4" />
      Back to members
    </Link>
  );
}

function SkeletonList() {
  return (
    <div className="flex flex-col gap-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <Skeleton key={i} className="h-8 w-full rounded-lg" />
      ))}
    </div>
  );
}
