"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BrainCircuit,
  Bug,
  CheckCircle2,
  Code2,
  GitBranch,
  Github,
  Lightbulb,
  MonitorSmartphone,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Terminal,
  Workflow,
} from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";

const workflow = [
  {
    number: "01",
    title: "Understand the requirement",
    description:
      "Break the request into the UI, Liquid data, styling, interactions, and expected behaviour. Clarify edge cases before touching code.",
    icon: Lightbulb,
    tag: "Plan first",
  },
  {
    number: "02",
    title: "Inspect the existing code",
    description:
      "Trace the current snippets, sections, assets, selectors, and event listeners. Understand what already works and what depends on it.",
    icon: Search,
    tag: "Protect existing work",
  },
  {
    number: "03",
    title: "Guide AI with context",
    description:
      "Share the relevant files, exact requirement, constraints, and acceptance criteria. Ask for an analysis and a minimal implementation plan.",
    icon: BrainCircuit,
    tag: "Specific prompts",
  },
  {
    number: "04",
    title: "Review and implement",
    description:
      "Use AI-assisted editing for repetitive or complex changes, then inspect the diff. Understand important functions, selectors, and data flow.",
    icon: Code2,
    tag: "Human in control",
  },
  {
    number: "05",
    title: "Test the real experience",
    description:
      "Run syntax and theme checks, open the storefront, test relevant templates and mobile layouts, and fix any regression before moving on.",
    icon: ShieldCheck,
    tag: "Verify the result",
  },
  {
    number: "06",
    title: "Commit cleanly",
    description:
      "Review Git status and the final diff, remove unintended changes, and commit only work that has been checked.",
    icon: GitBranch,
    tag: "Ship with confidence",
  },
];

const tools = [
  {
    name: "ChatGPT",
    role: "Think, plan & learn",
    detail: "Break down requirements, explain unfamiliar code, review approaches, and help investigate bugs.",
    icon: BrainCircuit,
  },
  {
    name: "Antigravity / AI editor",
    role: "Implement faster",
    detail: "Use context-aware assistance to navigate files, make focused edits, and handle repetitive coding.",
    icon: Code2,
  },
  {
    name: "VS Code",
    role: "Own the code",
    detail: "Read the implementation, inspect types, search references, review diffs, and keep control of the project.",
    icon: Terminal,
  },
  {
    name: "Browser DevTools",
    role: "Debug the browser",
    detail: "Inspect layout, responsive behaviour, console errors, network requests, and actual user interactions.",
    icon: MonitorSmartphone,
  },
  {
    name: "Shopify CLI",
    role: "Preview & validate",
    detail: "Run the theme locally, check Liquid and theme issues, and verify changes in a real storefront preview.",
    icon: ShoppingBag,
  },
  {
    name: "Git & GitHub",
    role: "Track every change",
    detail: "Review what changed, preserve history, collaborate safely, and keep verified work version-controlled.",
    icon: Github,
  },
];

const questions = [
  "Why is this Liquid object used here?",
  "How does this JavaScript listener connect to the button?",
  "What happens when a product has no image or selected variant?",
  "Could this CSS change affect another section or breakpoint?",
  "How does the product variant ID reach the Shopify cart?",
  "What does the failed API request tell me in the Network tab?",
];

export function AIWorkflowPageContent() {
  return (
    <div className="pt-28 pb-20 sm:pt-36 sm:pb-24">
      <section className="relative overflow-hidden border-b border-white/[0.06] pb-16 sm:pb-20">
        <div
          aria-hidden="true"
          className="bg-grid-pattern pointer-events-none absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-[340px] w-[640px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(45,212,191,0.14)_0%,rgba(56,189,248,0.06)_45%,transparent_75%)] blur-3xl"
        />
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono text-xs text-slate-300 transition-colors hover:border-teal-400/40 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="mt-9 max-w-4xl"
          >
            <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-teal-400/20 bg-teal-400/[0.07] px-3 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-teal-300">
              <Sparkles className="h-3.5 w-3.5" />
              How I work
            </span>
            <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Building smarter
              <span className="block bg-gradient-to-r from-teal-300 via-cyan-300 to-sky-400 bg-clip-text text-transparent">
                with AI, not blindly.
              </span>
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              I use AI to move faster through research, debugging, and
              implementation — while keeping engineering decisions, code
              understanding, and final verification in my hands.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#workflow"
                className="inline-flex items-center gap-2 rounded-xl bg-teal-400 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-teal-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-300"
              >
                Explore my workflow
                <ArrowDownIcon />
              </a>
              <Link
                href="/projects"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:border-white/30 hover:bg-white/[0.08]"
              >
                See my projects
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </motion.div>

          <div className="mt-12 grid gap-3 sm:grid-cols-3">
            {[
              ["01", "Understand the problem"],
              ["02", "Accelerate with AI"],
              ["03", "Verify before shipping"],
            ].map(([number, label]) => (
              <div
                key={number}
                className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-[#0d1017]/80 px-4 py-3"
              >
                <span className="font-mono text-xs text-teal-300">{number}</span>
                <span className="text-sm font-medium text-slate-200">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="workflow" className="border-b border-white/[0.06] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="My process"
            title="An AI-assisted development workflow."
            description="A practical process I can apply to real Shopify tasks without losing control of the codebase."
          />
          <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {workflow.map((step, index) => {
              const Icon = step.icon;
              return (
                <motion.article
                  key={step.number}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{ duration: 0.4, delay: index * 0.045 }}
                  className="group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0d1017]/95 p-5 transition-colors hover:border-teal-400/30 sm:p-6"
                >
                  <div className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-teal-400/50 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-slate-500">{step.number} / 06</span>
                    <span className="rounded-full border border-teal-400/15 bg-teal-400/[0.06] px-2.5 py-1 font-mono text-[10px] text-teal-300">
                      {step.tag}
                    </span>
                  </div>
                  <div className="mt-6 flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-teal-300">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 font-display text-lg font-semibold text-white">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{step.description}</p>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-b border-white/[0.06] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Real Shopify example"
            title="From a requirement to a verified feature."
            description="Imagine my senior asks: “Create a responsive product card with a wishlist button.” This is how I approach it."
          />
          <div className="mt-10 overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0b0f16]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-4 w-4 text-teal-300" />
                <span className="text-sm font-semibold text-white">Shopify task breakdown</span>
              </div>
              <span className="rounded-full border border-sky-400/20 bg-sky-400/[0.07] px-2.5 py-1 font-mono text-[10px] text-sky-300">PRODUCT CARD</span>
            </div>
            <div className="grid gap-0 lg:grid-cols-[1fr_1fr]">
              <div className="p-5 sm:p-7">
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-slate-500">Requirement</p>
                <h3 className="mt-3 font-display text-xl font-semibold text-white">Responsive product card + wishlist</h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-400">Before asking AI to edit files, I identify the parts involved and the existing behaviour that must remain intact.</p>
                <ul className="mt-6 space-y-3">
                  {["Liquid: product title, image, price and URL", "HTML: accessible card and wishlist button", "CSS: responsive layout and button states", "JavaScript: add, remove and sync wishlist state", "Testing: homepage, collection, search and product pages"].map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-slate-300">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-300" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="border-t border-white/[0.07] bg-white/[0.02] p-5 sm:p-7 lg:border-t-0 lg:border-l">
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-teal-300">Definition of done</p>
                <div className="mt-4 space-y-3">
                  {[
                    ["No broken existing features", "Keep current product-card behaviour and integrations."],
                    ["Consistent wishlist state", "The icon, count, and wishlist page stay in sync."],
                    ["Responsive and accessible", "Check touch targets, keyboard focus, and mobile layout."],
                    ["Verified changes", "Run checks, inspect the diff, and test the storefront."],
                  ].map(([title, description]) => (
                    <div key={title} className="rounded-xl border border-white/[0.07] bg-[#0d1017] p-4">
                      <p className="text-sm font-semibold text-white">{title}</p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-400">{description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-white/[0.06] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Prompt engineering"
            title="Give AI context, boundaries, and a clear outcome."
            description="A better prompt helps AI understand the project instead of guessing how it should work."
          />
          <div className="mt-10 grid gap-5 lg:grid-cols-2">
            <div className="rounded-2xl border border-rose-400/15 bg-rose-400/[0.035] p-5 sm:p-6">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-rose-300">Weak prompt</span>
              <p className="mt-5 font-display text-xl font-semibold text-white">“Make my Shopify website better.”</p>
              <p className="mt-3 text-sm leading-relaxed text-slate-400">Too broad. It gives no file context, acceptance criteria, or protection for existing functionality.</p>
            </div>
            <div className="rounded-2xl border border-teal-400/20 bg-teal-400/[0.045] p-5 sm:p-6">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-teal-300">Professional prompt</span>
              <p className="mt-5 text-sm leading-relaxed text-slate-200">
                “Inspect my existing Shopify product-card snippet and related JavaScript first. Identify the current architecture and functionality. Implement a responsive wishlist button without breaking existing behaviour. Reuse code where possible, explain the changes, and give me testing steps. Do not edit until you have reported your findings and plan.”
              </p>
              <button
                type="button"
                onClick={() => navigator.clipboard?.writeText("Inspect my existing Shopify product-card snippet and related JavaScript first. Identify the current architecture and functionality. Implement a responsive wishlist button without breaking existing behaviour. Reuse code where possible, explain the changes, and give me testing steps. Do not edit until you have reported your findings and plan.")}
                className="mt-5 inline-flex items-center gap-2 rounded-lg border border-teal-400/20 bg-teal-400/10 px-3 py-2 text-xs font-semibold text-teal-200 transition-colors hover:bg-teal-400/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
              >
                Copy prompt
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-white/[0.06] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="My toolkit"
            title="The right tool for each part of the job."
            description="AI supports the workflow. The editor, browser, CLI, and Git history help me stay accountable for the result."
          />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {tools.map((tool, index) => {
              const Icon = tool.icon;
              return (
                <motion.article
                  key={tool.name}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.35, delay: index * 0.04 }}
                  className="rounded-2xl border border-white/[0.08] bg-[#0d1017]/90 p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-teal-300">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-[10px] text-slate-500">0{index + 1}</span>
                  </div>
                  <h3 className="mt-5 font-display text-base font-semibold text-white">{tool.name}</h3>
                  <p className="mt-1 text-xs font-medium text-teal-300">{tool.role}</p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-400">{tool.detail}</p>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-b border-white/[0.06] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Developer responsibility"
            title="What I still need to understand myself."
            description="AI can suggest code. I need to know whether that code is correct, maintainable, and safe for the rest of the project."
          />
          <div className="mt-9 grid gap-3 sm:grid-cols-2">
            {questions.map((question) => (
              <div key={question} className="flex items-start gap-3 rounded-xl border border-white/[0.07] bg-[#0d1017]/75 p-4">
                <Bug className="mt-0.5 h-4 w-4 shrink-0 text-sky-300" />
                <p className="text-sm leading-relaxed text-slate-200">{question}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 rounded-2xl border border-teal-400/15 bg-gradient-to-br from-teal-400/[0.07] via-[#0d1017] to-sky-400/[0.04] p-6 sm:p-8">
            <div className="flex items-start gap-3">
              <Workflow className="mt-1 h-5 w-5 shrink-0 text-teal-300" />
              <div>
                <h3 className="font-display text-lg font-semibold text-white">My principle</h3>
                <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-300 sm:text-base">
                  I do not need to type every line manually to be a good developer. I need to understand what I am building, guide AI with the right context, review its work, and verify the result before I deliver it.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="pt-16 sm:pt-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#0e171b] via-[#0b0f17] to-[#081216] p-7 sm:p-10">
            <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-teal-400/[0.08] blur-3xl" />
            <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="max-w-xl">
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-teal-400">Keep building</p>
                <h2 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">Better judgement. Faster execution. Reliable code.</h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">That is how I want to use AI as a developer — as a tool that strengthens my process, not a replacement for understanding.</p>
              </div>
              <Link href="/projects" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-teal-400 px-5 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-teal-300">
                Explore my work
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function ArrowDownIcon() {
  return <ArrowRight className="h-4 w-4 rotate-90" />;
}
