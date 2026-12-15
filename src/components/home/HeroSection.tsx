"use client";

import { motion } from "framer-motion";
import { ArrowDownRight, Code2, Layers, Sparkles, Terminal } from "lucide-react";
import { HeroScene } from "@/components/3d/HeroScene";
import { Badge } from "@/components/ui/Badge";
import { PROFILE_INFO } from "@/data/portfolio";
import type { ProfileInfo } from "@/types/portfolio";

interface HeroSectionProps {
  profile?: ProfileInfo;
}

export function HeroSection({ profile = PROFILE_INFO }: HeroSectionProps) {
  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-white/[0.06] pt-28 pb-20 sm:pt-36 sm:pb-28"
    >
      {/* Subtle architectural grid & ambient glow */}
      <div
        aria-hidden="true"
        className="bg-grid-pattern pointer-events-none absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(45,212,191,0.14)_0%,rgba(56,189,248,0.06)_45%,transparent_75%)] blur-3xl"
      />

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
        {/* Left editorial column */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-7"
        >
          <Badge variant="accent" className="mb-6">
            <Sparkles className="h-3.5 w-3.5" />
            Shopify Developer • Web Developer &amp; Designer
          </Badge>

          <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl lg:leading-[1.08]">
            Crafting custom{" "}
            <span className="bg-gradient-to-r from-teal-300 via-cyan-300 to-sky-400 bg-clip-text text-transparent">
              Shopify storefronts
            </span>{" "}
            &amp; modern web experiences.
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Hi, I&apos;m <strong className="font-semibold text-white">{profile.name}</strong>.{" "}
            {profile.bio}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href="#projects"
              className="inline-flex items-center gap-2 rounded-xl bg-teal-400 px-5 py-3 text-sm font-semibold text-slate-950 shadow-[0_0_24px_rgba(45,212,191,0.22)] transition-all hover:bg-teal-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-300"
            >
              View Selected Projects
              <ArrowDownRight className="h-4 w-4" />
            </a>
            <a
              href="#contact"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-5 py-3 text-sm font-medium text-white transition-colors hover:border-white/30 hover:bg-white/[0.08] focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
            >
              Get in Touch
            </a>
          </div>
        </motion.div>

        {/* Right 3D sculpture stage + technical stack card */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-4 lg:col-span-5"
        >
          <div className="relative h-[260px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#090c13]/90 shadow-2xl sm:h-[300px]">
            <HeroScene />
            <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between px-4 py-3">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#06070b]/70 px-2.5 py-1 font-mono text-[11px] text-teal-300 backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-teal-400" />
                interactive.3d
              </span>
              <span className="hidden rounded-full border border-white/10 bg-[#06070b]/70 px-2.5 py-1 font-mono text-[11px] text-slate-400 backdrop-blur-md sm:inline-flex">
                Move cursor to orbit
              </span>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0d1017]/90 p-5 shadow-2xl">
            <div
              aria-hidden="true"
              className="holographic-border pointer-events-none absolute inset-x-8 top-0 h-px"
            />
            <div className="mb-5 flex items-center justify-between border-b border-white/[0.08] pb-4">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-teal-400" />
                <span className="font-mono text-xs text-slate-300">
                  developer.profile
                </span>
              </div>
              <span className="font-mono text-[11px] text-slate-500">
                v2026
              </span>
            </div>

            <div className="space-y-4">
              <div className="flex items-start gap-3.5 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5">
                <div className="mt-0.5 rounded-lg bg-teal-400/10 p-2 text-teal-300">
                  <Layers className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                    Current Role
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-white">
                    Shopify Frontend Developer Intern — Binary Tech Pvt Ltd
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5">
                <div className="mt-0.5 rounded-lg bg-sky-400/10 p-2 text-sky-300">
                  <Code2 className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                    Core Focus
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-white">
                    Liquid, Metaobjects, Next.js &amp; Django REST
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5">
                <div className="mt-0.5 rounded-lg bg-white/[0.06] p-2 text-slate-300">
                  <Terminal className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                    Education
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-white">
                    BCA — Shreyarth University (2026)
                  </p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
