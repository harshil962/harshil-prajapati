"use client";

import { motion } from "framer-motion";
import { Briefcase, GraduationCap, ShoppingBag } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";

const HIGHLIGHTS = [
  {
    icon: ShoppingBag,
    label: "Shopify Craft",
    value: "Storefront & Liquid",
    detail:
      "Building dynamic sections, metaobject-driven customization, and storefront JavaScript integrations.",
  },
  {
    icon: Briefcase,
    label: "Internship",
    value: "Binary Tech Pvt Ltd",
    detail:
      "Currently contributing as a Shopify Intern on real-world e-commerce and API-connected features.",
  },
  {
    icon: GraduationCap,
    label: "Education",
    value: "BCA (2026)",
    detail:
      "Completed Bachelor of Computer Applications at Shreyarth University with a focus on web development and software fundamentals.",
  },
];

export function AboutSection() {
  return (
    <section id="about" className="border-b border-white/[0.06] py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="About"
          title="Bridging e-commerce storefronts with modern web design."
          description="I enjoy turning complex product and storefront requirements into clean, maintainable interfaces backed by reliable APIs."
        />

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {HIGHLIGHTS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.article
                key={item.label}
                initial={{ opacity: 1, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{
                  duration: 0.4,
                  delay: idx * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="rounded-2xl border border-white/[0.08] bg-[#0d1017] p-6 transition-colors hover:border-teal-400/30"
              >
                <div className="mb-4 inline-flex rounded-xl border border-teal-400/20 bg-teal-400/10 p-2.5 text-teal-300">
                  <Icon className="h-5 w-5" />
                </div>
                <p className="font-mono text-xs uppercase tracking-wider text-slate-400">
                  {item.label}
                </p>
                <h3 className="mt-1 font-display text-xl font-semibold text-white">
                  {item.value}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-400">
                  {item.detail}
                </p>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
