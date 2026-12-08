"use client";

/**
 * OnboardingGate — auto-opens the society setup wizard.
 *
 * Mounted inside the admin/executive layouts. While the society's required
 * onboarding steps are incomplete and the admin hasn't snoozed, every
 * portal page redirects to /admin/onboarding. Renders nothing itself.
 */

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { useTenantOnboarding } from "@/hooks/useTenants";

const WIZARD_PATH = "/admin/onboarding";

export function OnboardingGate() {
  const { tenant, role } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const tenantId = tenant?.id ?? "";
  const onboarding = useTenantOnboarding(tenantId);

  const data = onboarding.data;
  const snoozed =
    !!data?.snoozed_until && new Date(data.snoozed_until) > new Date();
  const shouldRedirect =
    role === "SOCIETY_ADMIN" &&
    !!data &&
    !data.complete &&
    !snoozed &&
    pathname !== WIZARD_PATH &&
    !pathname.startsWith(`${WIZARD_PATH}/`);

  useEffect(() => {
    if (shouldRedirect) {
      router.replace(WIZARD_PATH);
    }
  }, [shouldRedirect, router]);

  return null;
}
