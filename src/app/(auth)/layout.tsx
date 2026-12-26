import type { Metadata } from "next";
import { AuthBrandPanel } from "@/components/app/auth/AuthBrandPanel";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="auth-shell">
      <AuthBrandPanel />
      <main className="auth-main">
        <div className="auth-content">{children}</div>
      </main>
    </div>
  );
}
