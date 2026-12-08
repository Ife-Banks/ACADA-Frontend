import type { Metadata } from "next";
import { OnboardingWizard } from "@/components/app/onboarding/OnboardingWizard";
import { RoleGate } from "@/components/app/shared/RoleGate";

export const metadata: Metadata = { title: "Society Setup" };

export default function OnboardingPage() {
  /* Society setup is the society admin's job. The route prefix already
     restricts this page; the gate is the second lock. */
  return (
    <RoleGate allow={["SOCIETY_ADMIN"]}>
      <OnboardingWizard />
    </RoleGate>
  );
}
