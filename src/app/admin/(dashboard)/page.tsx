import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  Award,
  Briefcase,
  ExternalLink,
  FileText,
  FolderKanban,
  GraduationCap,
  Mail,
  ShieldCheck,
  UserCog,
  Wrench,
} from "lucide-react";
import { ADMIN_NAV_ITEMS, type AdminNavItem } from "@/components/admin/admin-nav";
import { requireAdminSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Overview | Admin — Harshil Prajapati",
  robots: {
    index: false,
    follow: false,
  },
};

function ModuleIcon({ icon }: { icon: AdminNavItem["icon"] }) {
  const className = "h-5 w-5 text-teal-300";
  switch (icon) {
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
    default:
      return <ShieldCheck className={className} aria-hidden="true" />;
  }
}

export default async function AdminOverviewPage() {
  const session = await requireAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const modules = ADMIN_NAV_ITEMS.filter((item) => item.href !== "/admin");

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0d1017] p-6 sm:p-8">
        <div
          aria-hidden="true"
          className="bg-grid-pattern pointer-events-none absolute inset-0 opacity-25 [mask-image:radial-gradient(ellipse_at_top_right,black_20%,transparent_75%)]"
        />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-400/25 bg-teal-400/10 px-3 py-1 font-mono text-xs text-teal-300">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Protected Workspace
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Welcome back, {session.name}
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-300">
              Manage your portfolio content, review incoming contact messages,
              and organize your experience and projects from one place.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-xs font-medium text-white transition-colors hover:border-teal-400/40 hover:bg-teal-400/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
            >
              <span>View Portfolio</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Quick Navigation Shortcuts */}
      <section aria-labelledby="modules-heading" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2
              id="modules-heading"
              className="font-display text-lg font-semibold text-white"
            >
              Management Modules
            </h2>
            <p className="text-xs text-slate-400">
              Select a section below or use the sidebar to navigate.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {modules.map((mod) => (
            <Link
              key={mod.href}
              href={mod.href}
              className="group flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0d1017] p-5 transition-all hover:border-teal-400/35 hover:bg-[#111622] focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-teal-400/25 bg-teal-400/10">
                    <ModuleIcon icon={mod.icon} />
                  </div>
                  <ArrowRight
                    className="h-4 w-4 text-slate-500 transition-transform group-hover:translate-x-0.5 group-hover:text-teal-300"
                    aria-hidden="true"
                  />
                </div>

                <h3 className="mt-4 font-display text-base font-semibold text-white">
                  {mod.label}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                  {mod.description}
                </p>
              </div>

              <div className="mt-4 border-t border-white/[0.06] pt-3">
                <span className="font-mono text-[11px] text-teal-400/90 group-hover:text-teal-300">
                  Open {mod.label}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
