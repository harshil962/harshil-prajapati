import { GitHubIcon, LinkedInIcon } from "@/components/ui/BrandIcons";
import { PROFILE_INFO } from "@/data/portfolio";
import type { ProfileInfo } from "@/types/portfolio";

interface FooterProps {
  profile?: ProfileInfo;
}

export function Footer({ profile = PROFILE_INFO }: FooterProps) {
  return (
    <footer className="border-t border-white/[0.08] bg-[#05060a]">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-md border border-teal-400/30 bg-teal-400/10 font-mono text-xs font-semibold text-teal-300">
              {profile.monogram}
            </span>
            <span className="font-display text-sm font-semibold text-white">
              {profile.name}
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-400">
            {profile.role} • Built with Next.js, TypeScript, Tailwind CSS &amp; Framer Motion.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href={profile.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-white/20 hover:text-white"
          >
            <GitHubIcon className="h-3.5 w-3.5" />
            GitHub
          </a>
          <a
            href={profile.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-white/20 hover:text-white"
          >
            <LinkedInIcon className="h-3.5 w-3.5" />
            LinkedIn
          </a>
        </div>
      </div>
    </footer>
  );
}
