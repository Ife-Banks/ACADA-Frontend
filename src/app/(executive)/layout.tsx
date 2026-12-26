/**
 * Executive portal layout.
 * Roles: EXECUTIVE, SOCIETY_ADMIN (SOCIETY_ADMIN also sees the admin group)
 * Shows: dashboard KPIs, contribution cycles, schedules, loan approvals, ledger.
 */
import { SocietyPortalSidebar } from "@/components/layouts/SocietyPortalSidebar";
import { OnboardingGate } from "@/components/app/onboarding/OnboardingGate";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function ExecutiveLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="portal-shell flex min-h-screen bg-muted">
      <SocietyPortalSidebar />
      <main className="portal-main flex-1 overflow-y-auto p-6 lg:p-8">
        <OnboardingGate />
        {children}
      </main>
    </div>
  );
}
import type { Metadata } from "next";
