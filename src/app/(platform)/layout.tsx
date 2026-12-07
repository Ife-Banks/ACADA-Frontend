/**
 * Platform Admin layout (SUPER_ADMIN only).
 * Completely separate surface — manages all tenants cross-platform.
 */
import { PlatformSidebar } from "@/components/layouts/PlatformSidebar";

export default function PlatformLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="platform-shell">
      <PlatformSidebar />
      <main className="platform-main">
        <div className="platform-content">
          <header className="platform-workspace-bar">
            <div className="platform-workspace-context">
              <span className="platform-workspace-mark">A</span>
              <div>
                <p>ACADA <span>/</span> Platform administration</p>
                <small>Manage societies across the platform</small>
              </div>
            </div>
            <span className="platform-scope-badge">Global workspace</span>
          </header>
          {children}
        </div>
      </main>
    </div>
  );
}
