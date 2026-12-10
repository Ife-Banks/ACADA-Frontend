"use client";

/**
 * OnboardingGate — auto-opens the society setup wizard.
 *
 * Mounted inside the admin/executive layouts. While setup is incomplete and
 * the admin hasn't snoozed, keep portal navigation inside the wizard except
 * for setup screens and the dashboard, which remains the portal home.
 */

import { useEffect } from "react";
import Link from "next/link";
import { ArrowRight, Rocket } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { useTenantOnboarding } from "@/hooks/useTenants";

const WIZARD_PATH = "/admin/onboarding";
const ACCESSIBLE_PATHS = ["/admin/settings", "/admin/members", "/executive/dashboard"];

function isAccessibleDestination(pathname: string) {
  return ACCESSIBLE_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`)
  );
}

export function OnboardingGate() {
  const { tenant, role } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const tenantId = tenant?.id ?? "";
  const onboarding = useTenantOnboarding(tenantId);

  const data = onboarding.data;
  const accessibleDestination = isAccessibleDestination(pathname);
  const snoozed =
    !!data?.snoozed_until && new Date(data.snoozed_until) > new Date();
  const shouldRedirect =
    role === "SOCIETY_ADMIN" &&
    !!data &&
    !data.complete &&
    !snoozed &&
    !accessibleDestination &&
    pathname !== WIZARD_PATH &&
    !pathname.startsWith(`${WIZARD_PATH}/`);

  useEffect(() => {
    if (shouldRedirect) {
      router.replace(WIZARD_PATH);
    }
  }, [shouldRedirect, router]);

  if (
    role !== "SOCIETY_ADMIN" ||
    !data ||
    data.complete ||
    snoozed ||
    !accessibleDestination ||
    pathname === "/admin/members"
  ) {
    return null;
  }

  return (
    <aside className="onboarding-route-notice" role="status">
      <div className="onboarding-route-notice-copy">
        <Rocket aria-hidden="true" />
        <p>
          Society setup is in progress
          <span>{data.completed}/{data.total} steps complete</span>
        </p>
      </div>
      <Link href={WIZARD_PATH}>
        Return to setup
        <ArrowRight aria-hidden="true" />
      </Link>
    </aside>
  );
}
