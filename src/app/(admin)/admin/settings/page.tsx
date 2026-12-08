import type { Metadata } from "next";
import { Suspense } from "react";
import { SocietySettingsView } from "@/components/app/settings/SocietySettingsView";
import { RoleGate } from "@/components/app/shared/RoleGate";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Society Settings" };

export default function SocietySettingsPage() {
  /* Society settings are the society admin's. The route prefix already
     restricts this page; the gate is the second lock. SocietySettingsView
     reads ?tab= for deep links, so it sits inside Suspense. */
  return (
    <RoleGate allow={["SOCIETY_ADMIN"]}>
      <Suspense
        fallback={
          <div className="flex flex-col gap-4">
            <Skeleton className="h-6 w-40 rounded-lg" />
            <Skeleton className="h-72 w-full rounded-3xl" />
          </div>
        }
      >
        <SocietySettingsView />
      </Suspense>
    </RoleGate>
  );
}
