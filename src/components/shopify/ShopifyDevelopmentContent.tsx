"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  Braces,
  CheckCircle2,
  Code2,
  Layers3,
  MousePointerClick,
  Paintbrush2,
  ShieldCheck,
  Smartphone,
  Workflow,
} from "lucide-react";

const layers = [
  {
    id: "liquid",
    label: "Liquid",
    eyebrow: "Theme data + logic",
    title: "Liquid connects the store's data to the page.",
    description:
      "Liquid reads Shopify objects such as product, collection, cart and shop. It also uses tags, filters, sections, blocks, metafields and metaobjects to render merchant-managed content.",
    code: `{% if product %}
  <article class="product-card">
    <h2>{{ product.title | escape }}</h2>
    <p>{{ product.price | money }}</p>

    {% if product.available %}
      <span class="product-card__status">In stock</span>
    {% endif %}
  </article>
{% endif %}`,
    note: "Use Liquid for storefront data and server-rendered markup. It is not a replacement for JavaScript.",
    icon: Braces,
    color: "text-teal-300",
  },
  {
    id: "html",
    label: "HTML",
    eyebrow: "Page structure",
    title: "HTML gives each storefront element a clear structure.",
    description:
      "Liquid commonly outputs HTML. Semantic elements, labels, buttons and data attributes make the section accessible and give CSS and JavaScript stable hooks.",
    code: `<section class="product-panel" data-product-panel>
  <h2 class="product-panel__title">
    Product details
  </h2>

  <label for="size-option">Choose a size</label>
  <select id="size-option" name="size">
    <option value="small">Small</option>
    <option value="medium">Medium</option>
  </select>

  <button type="button" data-add-to-cart>
    Add to cart
  </button>
</section>`,
    note: "Prefer semantic HTML and existing theme snippets. Keep the markup understandable and accessible.",
    icon: Code2,
    color: "text-sky-300",
  },
  {
    id: "css",
    label: "CSS",
    eyebrow: "Visual design + responsive layout",
    title: "CSS makes the change match the store's design on every screen.",
    description:
      "CSS controls spacing, typography, states and responsive layouts. Scope selectors to the section or component so a new feature does not unexpectedly change other pages.",
    code: `.product-panel {
  display: grid;
  gap: 1rem;
  padding: 1.5rem;
  border: 1px solid #e5e7eb;
  border-radius: 1rem;
}

.product-panel__title {
  font-size: clamp(1.25rem, 2vw, 2rem);
}

@media (max-width: 749px) {
  .product-panel {
    padding: 1rem;
  }
}`,
    note: "Check desktop, tablet and mobile widths. Avoid broad selectors that can break unrelated theme sections.",
    icon: Paintbrush2,
    color: "text-violet-300",
  },
  {
    id: "javascript",
    label: "JavaScript",
    eyebrow: "Interaction + browser behaviour",
    title: "JavaScript makes storefront controls respond to shoppers.",
    description:
      "JavaScript handles interactions such as variant changes, drawers, filters, wishlist buttons and AJAX cart updates. It should work with the theme's existing events and avoid duplicate listeners.",
    code: `const addButton = document.querySelector(
  "[data-add-to-cart]"
);

addButton?.addEventListener("click", async () => {
  const response = await fetch("/cart/add.js", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      items: [{ id: selectedVariantId, quantity: 1 }]
    })
  });

  if (!response.ok) {
    throw new Error("Could not add this item");
  }

  const item = await response.json();
  document.dispatchEvent(
    new CustomEvent("cart:item-added", { detail: item })
  );
});`,
    note: "Use the selected variant ID from the actual product form, handle errors, and integrate with the theme's cart drawer/events.",
    icon: MousePointerClick,
    color: "text-amber-300",
  },
];

const workflow = [
  {
    number: "01",
    title: "Understand the request",
    body: "Clarify the expected behaviour, page location, device requirements and acceptance criteria before editing.",
  },
  {
    number: "02",
    title: "Inspect the existing theme",
    body: "Find the relevant template, section, snippet, asset and existing JavaScript. Understand what already works.",
  },
  {
    number: "03",
    title: "Build with the right layer",
    body: "Use Liquid for Shopify data, HTML for structure, CSS for presentation and JavaScript for browser interactions.",
  },
  {
    number: "04",
    title: "Test the change",
    body: "Preview the affected page, test desktop and mobile, check console/network errors and run theme checks.",
  },
  {
    number: "05",
    title: "Review before publishing",
    body: "Check for regressions on related templates and get approval before publishing changes to the live theme.",
  },
];

const examples = [
  {
    title: "Product card update",
    tags: "Liquid + HTML + CSS",
    detail:
      "Render the product title, price, image and availability from Shopify product data; keep the card markup reusable and style its layout responsively.",
  },
  {
    title: "Variant selector",
    tags: "Liquid + HTML + JavaScript",
    detail:
      "Render available options and variant IDs, then update price, availability, media and the selected variant when a shopper changes an option.",
  },
  {
    title: "Wishlist button",
    tags: "HTML + CSS + JavaScript",
    detail:
      "Add an accessible button with a stable data attribute, style saved and unsaved states, and persist the selected product using the store's chosen storage or app integration.",
  },
  {
    title: "Merchant-editable section",
    tags: "Liquid + HTML + CSS",
    detail:
      "Create a section with schema settings and blocks so a merchant can change headings, images, links and layout from the Shopify theme editor without hardcoding content.",
  },
];

export function ShopifyDevelopmentContent() {
  const [activeLayer, setActiveLayer] = useState("liquid");
  const active = layers.find((layer) => layer.id === activeLayer) ?? layers[0];
  const ActiveIcon = active.icon;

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
            className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono text-xs text-slate-300 transition-colors hover:border-teal-400/40 hover:text-white"
          >
            <ArrowDown className="h-3.5 w-3.5 rotate-90" />
            Back to portfolio
          </Link>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="mt-10 max-w-4xl"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-400/20 bg-teal-400/[0.08] px-3 py-1.5 font-mono text-xs text-teal-200">
              <Workflow className="h-3.5 w-3.5" />
              Shopify theme development
            </div>
            <h1 className="mt-6 font-display text-4xl font-bold tracking-tight text-white sm:text-6xl">
              How I build real Shopify storefront changes.
            </h1>
            <p className="mt-6 max-w-3xl text-base leading-relaxed text-slate-300 sm:text-lg">
              A practical look at how Liquid, HTML, CSS and JavaScript work
              together when updating an existing Shopify theme — from
              understanding a request to testing the finished change.
            </p>
            <div className="mt-8 flex flex-wrap gap-2">
              {["Shopify Liquid", "HTML5", "CSS3", "JavaScript", "Theme editor"].map((item) => (
                <span key={item} className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 font-mono text-xs text-slate-300">
                  {item}
                </span>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-teal-300">The four layers</p>
            <h2 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">
              One storefront change. Four technologies working together.
            </h2>
            <p className="mt-4 leading-relaxed text-slate-400">
              Liquid provides Shopify data and generates the page markup. HTML
              structures that markup, CSS styles it, and JavaScript adds
              behaviour in the browser.
            </p>
          </div>

          <div className="mt-9 grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
              {layers.map((layer, index) => {
                const Icon = layer.icon;
                const selected = activeLayer === layer.id;
                return (
                  <button
                    key={layer.id}
                    type="button"
                    onClick={() => setActiveLayer(layer.id)}
                    aria-pressed={selected}
                    className={`rounded-2xl border p-4 text-left transition-all sm:p-5 ${selected ? "border-teal-400/50 bg-teal-400/[0.08] shadow-[0_0_30px_rgba(45,212,191,0.08)]" : "border-white/[0.08] bg-[#0d1017] hover:border-white/20"}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Icon className={`h-5 w-5 ${layer.color}`} />
                      <span className="font-mono text-[10px] text-slate-500">0{index + 1}</span>
                    </div>
                    <h3 className="mt-3 font-display text-lg font-semibold text-white">{layer.label}</h3>
                    <p className="mt-1 text-xs text-slate-400">{layer.eyebrow}</p>
                  </button>
                );
              })}
            </div>

            <motion.div
              key={active.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden rounded-2xl border border-white/10 bg-[#0d1017]"
            >
              <div className="border-b border-white/[0.08] p-5 sm:p-6">
                <div className="flex items-center gap-2">
                  <ActiveIcon className={`h-5 w-5 ${active.color}`} />
                  <span className="font-mono text-xs uppercase tracking-wider text-slate-400">{active.label}</span>
                </div>
                <h3 className="mt-3 font-display text-xl font-semibold text-white sm:text-2xl">{active.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-400">{active.description}</p>
              </div>
              <div className="p-4 sm:p-6">
                <div className="mb-3 flex items-center justify-between">
                  <span className="font-mono text-xs text-slate-400">Example code</span>
                  <span className="rounded-md border border-white/10 px-2 py-1 font-mono text-[10px] text-slate-500">{active.label}</span>
                </div>
                <pre className="max-h-[420px] overflow-x-auto rounded-xl border border-white/[0.06] bg-[#07090e] p-4 text-xs leading-6 text-slate-200 sm:text-sm"><code>{active.code}</code></pre>
                <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-slate-400">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />
                  {active.note}
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="border-y border-white/[0.06] bg-white/[0.015] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-teal-300">Real storefront examples</p>
            <h2 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">
              What changes look like in a Shopify theme.
            </h2>
            <p className="mt-4 leading-relaxed text-slate-400">
              A client request rarely needs every technology equally. Choose
              the smallest set of theme layers that solves the requirement
              without disturbing existing storefront behaviour.
            </p>
          </div>

          <div className="mt-9 grid gap-4 md:grid-cols-2">
            {examples.map((example, index) => (
              <div key={example.title} className="rounded-2xl border border-white/[0.08] bg-[#0d1017] p-5 sm:p-6">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-display text-lg font-semibold text-white">{example.title}</h3>
                  <span className="shrink-0 rounded-md bg-teal-400/[0.08] px-2 py-1 font-mono text-[10px] text-teal-200">{String(index + 1).padStart(2, "0")}</span>
                </div>
                <p className="mt-2 font-mono text-[11px] text-sky-300">{example.tags}</p>
                <p className="mt-4 text-sm leading-relaxed text-slate-400">{example.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-white/[0.06] bg-white/[0.015] py-16 sm:py-20">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-teal-300">End-to-end example</p>
            <h2 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">
              Recently Viewed Products — Metro Shoes
            </h2>
            <p className="mt-4 leading-relaxed text-slate-400">
              A practical storefront feature from my portfolio project: record
              the products a visitor views, then display that visitor-specific
              history back on the Shopify storefront.
            </p>
            <div className="mt-6 space-y-4">
              <div className="flex gap-3">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-teal-400/10 font-mono text-xs text-teal-200">01</span>
                <div><h3 className="text-sm font-semibold text-white">Liquid + HTML</h3><p className="mt-1 text-sm leading-relaxed text-slate-400">A Shopify section renders product cards using product data and reusable markup.</p></div>
              </div>
              <div className="flex gap-3">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sky-400/10 font-mono text-xs text-sky-200">02</span>
                <div><h3 className="text-sm font-semibold text-white">JavaScript</h3><p className="mt-1 text-sm leading-relaxed text-slate-400">The storefront tracks product views and communicates with the Django REST endpoints using POST and GET requests.</p></div>
              </div>
              <div className="flex gap-3">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-violet-400/10 font-mono text-xs text-violet-200">03</span>
                <div><h3 className="text-sm font-semibold text-white">CSS</h3><p className="mt-1 text-sm leading-relaxed text-slate-400">The product list is styled to fit the storefront and adapt to smaller screens.</p></div>
              </div>
              <div className="flex gap-3">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-400/10 font-mono text-xs text-amber-200">04</span>
                <div><h3 className="text-sm font-semibold text-white">Django REST + Supabase</h3><p className="mt-1 text-sm leading-relaxed text-slate-400">The API stores and retrieves visitor-specific history while preserving Supabase persistence.</p></div>
              </div>
            </div>
            <Link href="/projects/metro-shoes-recently-viewed" className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-teal-300 transition-colors hover:text-teal-200">
              Read the project details <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="flex flex-col justify-center rounded-2xl border border-white/10 bg-[#0d1017] p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-xs text-slate-400">Feature flow</span>
              <span className="rounded-md border border-teal-400/20 bg-teal-400/[0.07] px-2 py-1 font-mono text-[10px] text-teal-200">Storefront integration</span>
            </div>
            <div className="mt-6 space-y-3">
              {[
                ["Shopper opens a product", "Shopify product page"],
                ["JavaScript records the view", "POST /api/recently-viewed/"],
                ["Django API saves the history", "Supabase persistence"],
                ["Storefront requests recent items", "GET /api/recently-viewed/{visitor_id}/"],
                ["Liquid section displays product cards", "Responsive Shopify UI"],
              ].map(([heading, detail], index) => (
                <div key={heading} className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.025] p-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/[0.06] font-mono text-[10px] text-teal-200">{index + 1}</span>
                  <div className="min-w-0"><p className="text-sm font-medium text-white">{heading}</p><p className="mt-0.5 break-all font-mono text-[10px] text-slate-500">{detail}</p></div>
                </div>
              ))}
            </div>
            <p className="mt-5 text-xs leading-relaxed text-slate-500">This is an implementation example from the Metro Shoes portfolio project, not a claim that every client store uses the same architecture.</p>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-teal-300">My implementation workflow</p>
            <h2 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">
              Inspect first. Change carefully. Test before delivery.
            </h2>
            <p className="mt-4 leading-relaxed text-slate-400">
              This is the workflow I follow for theme work: understand the
              existing codebase, make a focused change, then verify it in the
              storefront preview before it is published.
            </p>
          </div>

          <div className="mt-9 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {workflow.map((step, index) => (
              <div key={step.number} className="rounded-2xl border border-white/[0.08] bg-[#0d1017] p-5">
                <span className="font-mono text-xs text-teal-300">{step.number} / 05</span>
                <h3 className="mt-3 font-display text-lg font-semibold text-white">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{step.body}</p>
                {index === 3 ? <Smartphone className="mt-5 h-5 w-5 text-slate-500" /> : index === 4 ? <ShieldCheck className="mt-5 h-5 w-5 text-slate-500" /> : <Layers3 className="mt-5 h-5 w-5 text-slate-500" />}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-6">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-teal-400/20 bg-gradient-to-br from-teal-400/[0.09] to-sky-400/[0.04] p-6 sm:p-8 md:flex-row md:items-center">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-teal-200">Explore practical work</p>
              <h2 className="mt-2 font-display text-2xl font-bold text-white">See Shopify implementation in my projects.</h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
                Explore the Metro Shoes storefront integration and the Custom
                Shirt Studio prototype for examples of Shopify-focused work.
              </p>
            </div>
            <Link href="/projects" className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-teal-400 px-5 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-teal-300">
              View projects <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
