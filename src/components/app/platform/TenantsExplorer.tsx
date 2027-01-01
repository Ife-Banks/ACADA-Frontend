"use client";

/**
 * TenantsExplorer — platform-admin list of every cooperative society.
 *
 * GET /platform/tenants/ (all pages) + status actions. The list endpoint
 * supports `search=`, but the screen still loads every society once so the
 * text/status filters and pagination run across the whole platform rather
 * than a single API page.
 */

import { useMemo, useState } from "react";
import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Building2,
  CheckCircle2,
  ExternalLink,
  MoreHorizontal,
  PauseCircle,
  PlayCircle,
  Plus,
  PowerOff,
  Search,
  Inbox,
  X,
} from "lucide-react";
import { toast } from "@/lib/action-feedback";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { NmDialog } from "@/components/app/shared/NmDialog";
import {
  NmInput,
  NmErrorBanner,
} from "@/components/app/shared/NmField";
import { useAllTenants } from "@/hooks/useTenants";
import { usePlatformStats } from "@/hooks/useReports";
import {
  activateTenant,
  deactivateTenant,
  suspendTenant,
} from "@/lib/api/tenants";
import { qk } from "@/lib/query-keys";
import { ApiError } from "@/lib/api/client";
import type { TenantStatus, TenantSummary } from "@/lib/types";
import { CreateTenantDialog } from "./CreateTenantDialog";
import { OnboardingBadge, TenantStatusBadge } from "./PlatformBadges";

const PAGE_SIZE = 25;

function formatDate(value?: string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-NG", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function Stat({
  icon: Icon,
  label,
  value,
  hint,
  delay,
  onClick,
  active = false,
}: {
  icon: React.ElementType;
  label: string;
  value: React.ReactNode;
  hint?: string;
  delay: number;
  onClick?: () => void;
  active?: boolean;
}) {
  const contents = (
    <>
      <div className="tenants-stat-icon">
        <Icon className="w-5 h-5" />
      </div>
      <div className="tenants-stat-copy">
        <p className="tenants-stat-value">{value}</p>
        <p className="tenants-stat-label">{label}</p>
        {hint && <p className="tenants-stat-hint">{hint}</p>}
      </div>
    </>
  );

  return (
    onClick ? (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={active}
        className={`tenants-stat${active ? " is-active" : ""}`}
        style={{ animationDelay: `${delay}ms` }}
      >
        {contents}
      </button>
    ) : (
      <div className="tenants-stat" style={{ animationDelay: `${delay}ms` }}>
        {contents}
      </div>
    )
  );
}

interface StatusAction {
  tenant: TenantSummary;
  next: TenantStatus;
}

export function TenantsExplorer() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"all" | TenantStatus>("all");
  const [createOpen, setCreateOpen] = useState(false);
  const [statusAction, setStatusAction] = useState<StatusAction | null>(null);

  const queryClient = useQueryClient();
  const list = useAllTenants();
  const stats = usePlatformStats();

  /*
   * Load every society once and paginate/filter locally. This keeps search
   * working across the whole platform rather than a single API page.
   */
  const rows = useMemo(() => list.data ?? [], [list.data]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return rows.filter((t) => {
      if (status !== "all" && t.status !== status) return false;
      if (!term) return true;
      return (
        t.name.toLowerCase().includes(term) ||
        t.code.toLowerCase().includes(term) ||
        (t.institution_name ?? "").toLowerCase().includes(term)
      );
    });
  }, [rows, search, status]);

  const statusMutation = useMutation({
    mutationFn: ({ tenant, next }: StatusAction) => {
      if (next === "active") return activateTenant(tenant.id);
      if (next === "suspended") return suspendTenant(tenant.id);
      return deactivateTenant(tenant.id);
    },
    onSuccess: (res) => {
      toast.success(res.detail);
      queryClient.invalidateQueries({ queryKey: qk.tenants.root });
      queryClient.invalidateQueries({ queryKey: qk.reports.platformStats });
      setStatusAction(null);
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiError
          ? err.messages[0] ?? "Could not update the society status."
          : "Could not update the society status."
      );
    },
  });

  const filteredTotal = filtered.length;
  const totalPages = Math.max(1, Math.ceil(filteredTotal / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageRows = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );
  const from = filteredTotal === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const to = Math.min(currentPage * PAGE_SIZE, filteredTotal);
  const hasFilters = search.trim().length > 0 || status !== "all";
  const statusCounts: Record<"all" | TenantStatus, number> = {
    all: rows.length,
    active: rows.filter((tenant) => tenant.status === "active").length,
    suspended: rows.filter((tenant) => tenant.status === "suspended").length,
    deactivated: rows.filter((tenant) => tenant.status === "deactivated").length,
  };

  function selectStatus(next: "all" | TenantStatus) {
    setStatus(next);
    setPage(1);
  }

  const actionCopy = statusAction
    ? {
        active: {
          title: "Activate society",
          body: `${statusAction.tenant.name} will regain access to the platform.`,
          label: "Activate",
          variant: "primary" as const,
        },
        suspended: {
          title: "Suspend society",
          body: `${statusAction.tenant.name} will be blocked from signing in until reactivated.`,
          label: "Suspend",
          variant: "danger" as const,
        },
        deactivated: {
          title: "Deactivate society",
          body: `${statusAction.tenant.name} will be marked inactive. This is intended for offboarded societies.`,
          label: "Deactivate",
          variant: "danger" as const,
        },
      }[statusAction.next]
    : null;

  return (
    <div className="tenants-workspace">
      {/* Header */}
      <header className="tenants-heading">
        <div>
          <p className="tenants-eyebrow">PLATFORM DIRECTORY</p>
          <h1>Cooperative societies</h1>
          <p>Manage every society on CoopLedger from one workspace.</p>
        </div>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="tenants-add-button"
        >
          <Plus className="w-4 h-4" />
          Add society
        </button>
      </header>

      {/* Stats */}
      <div className="tenants-stats">
        <Stat
          icon={Building2}
          label="Total societies"
          value={list.isLoading ? "…" : rows.length}
          hint="Across all workspaces"
          delay={0}
          onClick={() => selectStatus("all")}
          active={status === "all"}
        />
        <Stat
          icon={CheckCircle2}
          label="Active"
          value={stats.isLoading ? "…" : stats.data?.active_tenants ?? "—"}
          hint="Operational societies"
          delay={75}
          onClick={() => selectStatus(status === "active" ? "all" : "active")}
          active={status === "active"}
        />
        <Stat
          icon={PauseCircle}
          label="Suspended"
          value={stats.isLoading ? "…" : stats.data?.suspended_tenants ?? "—"}
          hint="Access temporarily blocked"
          delay={150}
          onClick={() => selectStatus(status === "suspended" ? "all" : "suspended")}
          active={status === "suspended"}
        />
        <Stat
          icon={PowerOff}
          label="Deactivated"
          value={
            stats.isLoading || stats.isError
              ? "…"
              : Math.max(
                  0,
                  (stats.data?.total_tenants ?? 0) -
                    (stats.data?.active_tenants ?? 0) -
                    (stats.data?.suspended_tenants ?? 0)
                )
          }
          hint="Offboarded societies"
          delay={225}
          onClick={() => selectStatus(status === "deactivated" ? "all" : "deactivated")}
          active={status === "deactivated"}
        />
      </div>

      {/* Table */}
      <section className="tenants-panel">
        <div className="tenants-toolbar">
          <div className="tenants-toolbar-heading">
            <div>
              <h2>Society directory</h2>
              <p>Search, filter, and open a society workspace.</p>
            </div>
            <span className="tenants-result-count">
              {filteredTotal} {filteredTotal === 1 ? "society" : "societies"}
            </span>
          </div>
          <div className="tenants-search-row">
            <NmInput
              icon={Search}
              type="search"
              placeholder="Search societies by name, code, or institution…"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="tenants-search"
              rightSlot={search ? (
                <button
                  type="button"
                  className="tenants-clear-search"
                  aria-label="Clear search"
                  onClick={() => { setSearch(""); setPage(1); }}
                >
                  <X className="size-4" />
                </button>
              ) : undefined}
            />
          </div>
          <div className="tenants-status-filters" role="group" aria-label="Filter societies by status">
            {([
              ["all", "All societies"],
              ["active", "Active"],
              ["suspended", "Suspended"],
              ["deactivated", "Deactivated"],
            ] as const).map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={status === value}
                className={status === value ? "is-active" : ""}
                onClick={() => selectStatus(value)}
              >
                {label}<span>{statusCounts[value]}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="tenants-table-wrap">
          {list.isError && (
            <div className="pt-4">
              <NmErrorBanner message="Could not load societies. Check your connection and try again." />
            </div>
          )}

          {list.isLoading ? (
            <div className="flex flex-col gap-3 pt-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full rounded-xl" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="platform-empty-state">
              <div className="platform-empty-icon">
                <Inbox className="w-8 h-8" />
              </div>
              <div>
                <p className="platform-empty-title">
                  {hasFilters ? "No societies match your filters." : "No societies yet."}
                </p>
                <p className="platform-empty-copy">
                  {hasFilters
                    ? "Try a different search term or status."
                    : "Create the first cooperative society to get started."}
                </p>
              </div>
            </div>
          ) : (
            <Table className="tenants-table">
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[36%]">Society</TableHead>
                  <TableHead>Account status</TableHead>
                  <TableHead>Setup progress</TableHead>
                  <TableHead>Added</TableHead>
                  <TableHead className="text-right" aria-label="Actions" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {pageRows.map((t) => (
                  <TableRow key={t.id} className="group">
                    <TableCell>
                      <Link
                        href={`/platform/tenants/${t.id}`}
                        className="tenants-identity"
                      >
                        <div className="tenants-row-mark">
                          <Building2 className="w-4 h-4 text-brand-primary" />
                        </div>
                        <div className="tenants-row-copy">
                          <p className="tenants-row-name">
                            {t.name}
                          </p>
                          <p className="tenants-row-meta">
                            <span>{t.code}</span>
                            {t.institution_name && <><i>·</i>{t.institution_name}</>}
                          </p>
                          <span className="mt-1 inline-flex w-fit rounded-full bg-brand-primary/10 px-2 py-0.5 text-[10px] font-semibold capitalize text-brand-primary">
                            {t.cooperative_type.replaceAll("_", " ")}
                          </span>
                        </div>
                      </Link>
                    </TableCell>
                    <TableCell>
                      <TenantStatusBadge status={t.status} />
                    </TableCell>
                    <TableCell>
                      <OnboardingBadge state={t.onboarding_state} />
                    </TableCell>
                    <TableCell className="tenants-date-cell">
                      {formatDate(t.created_at)}
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          className="tenants-row-actions"
                          aria-label={`Actions for ${t.name}`}
                        >
                          <MoreHorizontal className="w-4 h-4" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem render={<Link href={`/platform/tenants/${t.id}`} />}>
                            <ExternalLink className="size-4" />
                            View details
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          {t.status !== "active" && (
                            <DropdownMenuItem
                              onClick={() =>
                                setStatusAction({ tenant: t, next: "active" })
                              }
                            >
                              <PlayCircle className="size-4" />
                              Activate
                            </DropdownMenuItem>
                          )}
                          {t.status !== "suspended" && t.status !== "deactivated" && (
                            <DropdownMenuItem
                              onClick={() =>
                                setStatusAction({ tenant: t, next: "suspended" })
                              }
                            >
                              <PauseCircle className="size-4" />
                              Suspend
                            </DropdownMenuItem>
                          )}
                          {t.status !== "deactivated" && (
                            <DropdownMenuItem
                              variant="destructive"
                              onClick={() =>
                                setStatusAction({ tenant: t, next: "deactivated" })
                              }
                            >
                              <PowerOff className="size-4" />
                              Deactivate
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>

        {!list.isLoading && totalPages > 1 && (
          <div className="tenants-pagination">
            <p>
              Showing <strong>{from}</strong>–<strong>{to}</strong> of <strong>{filteredTotal}</strong> societies
            </p>
            <div className="tenants-pagination-controls">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="tenants-page-button"
              >
                Prev
              </button>
              <span>
                Page {currentPage} of {totalPages}
              </span>
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="tenants-page-button"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>

      <CreateTenantDialog open={createOpen} onClose={() => setCreateOpen(false)} />

      <NmDialog
        className="platform-dialog"
        open={!!statusAction}
        onClose={() => setStatusAction(null)}
        title={actionCopy?.title ?? "Update society"}
        description={actionCopy?.body}
        confirmLabel={actionCopy?.label}
        variant={actionCopy?.variant}
        loading={statusMutation.isPending}
        onConfirm={() => statusAction && statusMutation.mutate(statusAction)}
      >
        <p className="text-sm text-muted-foreground leading-relaxed">
          This action is audited and takes effect immediately. You can change the
          status again at any time.
        </p>
      </NmDialog>
    </div>
  );
}
