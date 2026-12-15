"use client";

import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { ContactScene } from "@/components/3d/ContactScene";
import { GitHubIcon, LinkedInIcon } from "@/components/ui/BrandIcons";
import { PROFILE_INFO } from "@/data/portfolio";
import type { ProfileInfo } from "@/types/portfolio";

interface ContactSectionProps {
  profile?: ProfileInfo;
}

export function ContactSection({
  profile = PROFILE_INFO,
}: ContactSectionProps) {
  return (
    <section id="contact" className="py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 1, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#0e131d] via-[#0b0f17] to-[#081216] p-8 sm:p-12"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-teal-400/10 blur-3xl"
          />

          <div className="relative grid items-center gap-10 lg:grid-cols-12">
            {/* Accessible HTML contact copy & links */}
            <div className="lg:col-span-7">
              <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-teal-400">
                Contact
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Let&apos;s connect and build something solid.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-300">
                Open to Shopify development, web development, and web design
                opportunities and collaborations. Reach out directly via
                LinkedIn or explore my work on GitHub.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <a
                  href={profile.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-400 px-5 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-teal-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-300"
                >
                  <LinkedInIcon className="h-4 w-4" />
                  Connect on LinkedIn
                  <ArrowUpRight className="h-4 w-4" />
                </a>

                <a
                  href={profile.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-5 py-3 text-sm font-medium text-white transition-colors hover:border-white/30 hover:bg-white/[0.08] focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
                >
                  <GitHubIcon className="h-4 w-4" />
                  GitHub (@harshil962)
                </a>
              </div>
            </div>

            {/* Framed 3D Contact Sculpture */}
            <div className="lg:col-span-5">
              <div className="relative h-[220px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#080b12]/90 shadow-2xl sm:h-[260px]">
                <ContactScene />
                <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between px-4 py-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#06070b]/70 px-2.5 py-1 font-mono text-[11px] text-teal-300 backdrop-blur-md">
                    <span className="h-1.5 w-1.5 rounded-full bg-teal-400" />
                    contact.node
                  </span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
