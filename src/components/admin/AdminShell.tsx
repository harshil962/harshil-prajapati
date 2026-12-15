"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Award,
  Briefcase,
  ExternalLink,
  FileText,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  Mail,
  Menu,
  ShieldCheck,
  UserCog,
  Wrench,
  X,
} from "lucide-react";
import { LogoutButton } from "@/components/admin/LogoutButton";
import { ADMIN_NAV_ITEMS, type AdminNavItem } from "@/components/admin/admin-nav";

interface AdminShellProps {
  admin: {
    name: string;
    email: string;
  };
  children: ReactNode;
}

function NavIcon({ icon, className }: { icon: AdminNavItem["icon"]; className?: string }) {
  switch (icon) {
    case "overview":
      return <LayoutDashboard className={className} aria-hidden="true" />;
    case "profile":
      return <UserCog className={className} aria-hidden="true" />;
    case "projects":
      return <FolderKanban className={className} aria-hidden="true" />;
    case "skills":
      return <Wrench className={className} aria-hidden="true" />;
    case "experience":
      return <Briefcase className={className} aria-hidden="true" />;
    case "education":
      return <GraduationCap className={className} aria-hidden="true" />;
    case "certifications":
      return <Award className={className} aria-hidden="true" />;
    case "messages":
      return <Mail className={className} aria-hidden="true" />;
    case "blog":
      return <FileText className={className} aria-hidden="true" />;
  }
}

function isNavItemActive(pathname: string, href: string): boolean {
  if (href === "/admin") {
    return pathname === "/admin";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminShell({ admin, children }: AdminShellProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeItem =
    ADMIN_NAV_ITEMS.find((item) => isNavItemActive(pathname, item.href)) ??
    ADMIN_NAV_ITEMS[0];

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen]);

  const renderNavLinks = (onNavigate?: () => void) => (
    <nav aria-label="Admin navigation" className="flex-1 space-y-1 px-3 py-4">
      {ADMIN_NAV_ITEMS.map((item) => {
        const active = isNavItemActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={`group flex items-center gap-3 rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${
              active
                ? "border-teal-400/35 bg-teal-400/10 text-teal-300 shadow-[0_0_20px_-10px_rgba(45,212,191,0.5)]"
                : "border-transparent text-slate-400 hover:border-white/10 hover:bg-white/[0.04] hover:text-white"
            }`}
          >
            <NavIcon
              icon={item.icon}
              className={`h-4 w-4 shrink-0 transition-colors ${
                active
                  ? "text-teal-300"
                  : "text-slate-500 group-hover:text-slate-200"
              }`}
            />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  const renderSidebarFooter = () => (
    <div className="border-t border-white/[0.08] p-3">
      <Link
        href="/"
        className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.02] px-3 py-2.5 text-xs font-medium text-slate-300 transition-colors hover:border-teal-400/35 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
      >
        <span>View Live Portfolio</span>
        <ExternalLink className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
      </Link>
    </div>
  );

  return (
    <div className="relative flex min-h-screen bg-background text-foreground">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-white/[0.08] bg-[#090c12] lg:flex">
        <div className="flex h-16 items-center gap-3 border-b border-white/[0.08] px-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-teal-400/30 bg-teal-400/10 font-display text-sm font-bold text-teal-300">
            HP.
          </div>
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-semibold text-white">
              Admin Console
            </p>
            <p className="truncate font-mono text-[11px] text-slate-400">
              Portfolio CMS
            </p>
          </div>
        </div>

        {renderNavLinks()}
        {renderSidebarFooter()}
      </aside>

      {/* Mobile / Tablet Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Admin navigation drawer"
        >
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />

          <aside
            id="admin-mobile-sidebar"
            className="relative z-10 flex w-72 max-w-[85vw] flex-col border-r border-white/[0.1] bg-[#090c12] shadow-2xl"
          >
            <div className="flex h-16 items-center justify-between border-b border-white/[0.08] px-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-teal-400/30 bg-teal-400/10 font-display text-xs font-bold text-teal-300">
                  HP.
                </div>
                <span className="font-display text-sm font-semibold text-white">
                  Admin Console
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {renderNavLinks(() => setMobileMenuOpen(false))}
            {renderSidebarFooter()}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-white/[0.08] bg-[#06070b]/85 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              aria-controls="admin-mobile-sidebar"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-slate-300 hover:border-teal-400/40 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 lg:hidden"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="min-w-0">
              <p className="truncate font-display text-base font-semibold text-white sm:text-lg">
                {activeItem.label}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 sm:flex">
              <ShieldCheck
                className="h-3.5 w-3.5 shrink-0 text-teal-400"
                aria-hidden="true"
              />
              <div className="text-right leading-tight">
                <p className="text-xs font-medium text-white">{admin.name}</p>
                <p className="font-mono text-[10px] text-slate-400">
                  {admin.email}
                </p>
              </div>
            </div>

            <LogoutButton />
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
