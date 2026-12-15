"use client";

import { motion } from "framer-motion";
import {
  Database,
  LayoutGrid,
  Server,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { SkillsOrbitScene } from "@/components/3d/SkillsOrbitScene";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SKILL_CATEGORIES } from "@/data/portfolio";
import type { SkillCategory } from "@/types/portfolio";

const CATEGORY_ICONS: Record<string, typeof ShoppingBag> = {
  shopify: ShoppingBag,
  frontend: LayoutGrid,
  backend: Server,
  "data-tools": Database,
  "ai-tools": Sparkles,
};

interface SkillsSectionProps {
  categories?: SkillCategory[];
}

export function SkillsSection({
  categories = SKILL_CATEGORIES,
}: SkillsSectionProps) {
  return (
    <section id="skills" className="border-b border-white/[0.06] py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Technical Skills"
          title="Tools and technologies I work with."
          description="Grouped across Shopify storefront development, modern React frontends, Django REST backends, and relational databases."
        />

        <div className="mt-12 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0a0d14]/90">
          <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-3">
            <span className="inline-flex items-center gap-2 font-mono text-xs text-teal-300">
              <span className="h-1.5 w-1.5 rounded-full bg-teal-400" />
              skills.orbit
            </span>
            <span className="font-mono text-[11px] text-slate-400">
              Core Technologies
            </span>
          </div>
          <div className="relative h-[220px] w-full sm:h-[300px] md:h-[340px]">
            <SkillsOrbitScene categories={categories} />
          </div>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {categories.map((category, idx) => {
            const Icon = CATEGORY_ICONS[category.id] ?? LayoutGrid;
            return (
              <motion.div
                key={category.id}
                initial={{ opacity: 1, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{
                  duration: 0.4,
                  delay: idx * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="rounded-2xl border border-white/[0.08] bg-[#0d1017] p-6 transition-colors hover:border-white/20"
              >
                <div className="flex items-start gap-3.5">
                  <div className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5 text-teal-300">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-semibold text-white">
                      {category.title}
                    </h3>
                    <p className="mt-1 text-sm text-slate-400">
                      {category.description}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  {category.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 font-mono text-xs text-slate-200 transition-colors hover:border-teal-400/40 hover:bg-teal-400/10 hover:text-teal-200"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
