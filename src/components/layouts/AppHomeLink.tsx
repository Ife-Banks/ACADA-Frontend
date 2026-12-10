"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { ROLE_HOME } from "@/lib/roles";

function homeForPath(pathname: string) {
  if (pathname.startsWith("/platform")) return "/platform/stats";
  if (pathname.startsWith("/admin")) return "/executive/dashboard";
  if (pathname.startsWith("/executive")) return "/executive/dashboard";
  if (pathname.startsWith("/member")) return "/member/dashboard";
  return null;
}

export function AppHomeLink({
  children,
  className,
  ariaLabel = "CoopLedger home",
}: {
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
}) {
  const pathname = usePathname();
  const { role, isLoading } = useAuth();
  const roleHome = role === "SOCIETY_ADMIN" ? "/executive/dashboard" : role && ROLE_HOME[role];
  const href = roleHome || homeForPath(pathname) || (isLoading ? "/login" : "/");

  return (
    <Link href={href} className={className} aria-label={ariaLabel}>
      {children}
    </Link>
  );
}
