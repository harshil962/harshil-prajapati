"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  Loader2,
  Mail,
  Send,
} from "lucide-react";
import { ContactScene } from "@/components/3d/ContactScene";
import { Badge } from "@/components/ui/Badge";
import { GitHubIcon, LinkedInIcon } from "@/components/ui/BrandIcons";
import { PROFILE_INFO } from "@/data/portfolio";
import type { ProfileInfo } from "@/types/portfolio";
import {
  validateContactPayload,
  type ContactFieldErrors,
} from "@/lib/validations/contact";

interface ContactPageContentProps {
  profile?: ProfileInfo;
}

export function ContactPageContent({
  profile = PROFILE_INFO,
}: ContactPageContentProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");

  const [fieldErrors, setFieldErrors] = useState<ContactFieldErrors>({});
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatusMessage(null);
    setIsSuccess(false);

    const validation = validateContactPayload({
      name,
      email,
      subject,
      message,
      website,
    });

    if (validation.isSpam) {
      setStatusMessage("Submission could not be processed.");
      return;
    }

    if (!validation.valid) {
      setFieldErrors(validation.errors);
      setStatusMessage("Please check the highlighted fields below.");
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validation.data),
      });

      const payload = (await response.json().catch(() => null)) as {
        ok?: boolean;
        message?: string;
        error?: string;
        fieldErrors?: ContactFieldErrors;
      } | null;

      if (payload?.fieldErrors) {
        setFieldErrors(payload.fieldErrors);
      }

      if (response.ok && payload?.ok) {
        setIsSuccess(true);
        setStatusMessage(
          payload.message ?? "Thank you! Your message has been received."
        );
        setName("");
        setEmail("");
        setSubject("");
        setMessage("");
        return;
      }

      setStatusMessage(
        payload?.error ??
          "Unable to save your message right now. Please reach out directly via LinkedIn or GitHub."
      );
    } catch {
      setStatusMessage(
        "Unable to reach the contact endpoint. Please reach out via LinkedIn or GitHub."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="pt-28 pb-20 sm:pt-36 sm:pb-24">
      <section className="relative overflow-hidden border-b border-white/[0.06] pb-14 sm:pb-16">
        <div
          aria-hidden="true"
          className="bg-grid-pattern pointer-events-none absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-[340px] w-[640px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(45,212,191,0.12)_0%,rgba(56,189,248,0.05)_45%,transparent_75%)] blur-3xl"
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
            initial={{ opacity: 1, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 max-w-3xl"
          >
            <Badge variant="accent" className="mb-5">
              <Mail className="h-3.5 w-3.5" />
              Contact
            </Badge>

            <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Get in Touch
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
              Open to Shopify development, web development, and web design
              opportunities. Send a message below or connect directly via
              LinkedIn and GitHub.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="pt-12 sm:pt-16">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Contact Form */}
          <div className="min-w-0 rounded-2xl border border-white/[0.08] bg-[#0d1017]/95 p-5 sm:p-8 lg:col-span-7">
            <h2 className="font-display text-xl font-bold text-white">
              Send a Message
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              All fields are validated on both client and server.
            </p>

            <form
              onSubmit={handleSubmit}
              noValidate
              className="mt-6 space-y-5"
            >
              {/* Accessible honeypot field */}
              <div aria-hidden="true" className="hidden">
                <label htmlFor="contact-hp">Leave this field empty</label>
                <input
                  id="contact-hp"
                  name="hp_field"
                  type="text"
                  tabIndex={-1}
                  autoComplete="new-password"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="min-w-0">
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-medium uppercase tracking-wider text-slate-300"
                  >
                    Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    aria-invalid={Boolean(fieldErrors.name)}
                    aria-describedby={
                      fieldErrors.name ? "contact-name-error" : undefined
                    }
                    placeholder="Your name"
                    className="mt-2 w-full rounded-xl border border-white/10 bg-[#080b12] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-teal-400/60 focus:outline-none focus:ring-2 focus:ring-teal-400/30"
                  />
                  {fieldErrors.name ? (
                    <p
                      id="contact-name-error"
                      className="mt-1.5 text-xs text-amber-300"
                    >
                      {fieldErrors.name}
                    </p>
                  ) : null}
                </div>

                <div className="min-w-0">
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-medium uppercase tracking-wider text-slate-300"
                  >
                    Email
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    aria-invalid={Boolean(fieldErrors.email)}
                    aria-describedby={
                      fieldErrors.email ? "contact-email-error" : undefined
                    }
                    placeholder="you@example.com"
                    className="mt-2 w-full rounded-xl border border-white/10 bg-[#080b12] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-teal-400/60 focus:outline-none focus:ring-2 focus:ring-teal-400/30"
                  />
                  {fieldErrors.email ? (
                    <p
                      id="contact-email-error"
                      className="mt-1.5 text-xs text-amber-300"
                    >
                      {fieldErrors.email}
                    </p>
                  ) : null}
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="block text-xs font-medium uppercase tracking-wider text-slate-300"
                >
                  Subject
                </label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  aria-invalid={Boolean(fieldErrors.subject)}
                  aria-describedby={
                    fieldErrors.subject ? "contact-subject-error" : undefined
                  }
                  placeholder="Shopify storefront, web project, or inquiry"
                  className="mt-2 w-full rounded-xl border border-white/10 bg-[#080b12] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-teal-400/60 focus:outline-none focus:ring-2 focus:ring-teal-400/30"
                />
                {fieldErrors.subject ? (
                  <p
                    id="contact-subject-error"
                    className="mt-1.5 text-xs text-amber-300"
                  >
                    {fieldErrors.subject}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-medium uppercase tracking-wider text-slate-300"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  aria-invalid={Boolean(fieldErrors.message)}
                  aria-describedby={
                    fieldErrors.message ? "contact-message-error" : undefined
                  }
                  placeholder="Tell me about your project or opportunity..."
                  className="mt-2 w-full resize-y rounded-xl border border-white/10 bg-[#080b12] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-teal-400/60 focus:outline-none focus:ring-2 focus:ring-teal-400/30"
                />
                {fieldErrors.message ? (
                  <p
                    id="contact-message-error"
                    className="mt-1.5 text-xs text-amber-300"
                  >
                    {fieldErrors.message}
                  </p>
                ) : null}
              </div>

              {statusMessage ? (
                <div
                  role="status"
                  aria-live="polite"
                  className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-sm ${
                    isSuccess
                      ? "border-teal-400/35 bg-teal-400/10 text-teal-200"
                      : "border-amber-400/30 bg-amber-400/10 text-amber-200"
                  }`}
                >
                  {isSuccess ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-300" />
                  ) : (
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                  )}
                  <span>{statusMessage}</span>
                </div>
              ) : null}

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 rounded-xl bg-teal-400 px-5 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-teal-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-300 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Validating...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Send Message
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Direct Channels + 3D Contact Scene */}
          <div className="min-w-0 space-y-6 lg:col-span-5">
            <div className="relative h-[220px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#080b12]/90 shadow-2xl sm:h-[250px]">
              <ContactScene />
              <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between px-4 py-3">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#06070b]/70 px-2.5 py-1 font-mono text-[11px] text-teal-300 backdrop-blur-md">
                  <span className="h-1.5 w-1.5 rounded-full bg-teal-400" />
                  contact.node
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-white/[0.08] bg-[#0d1017]/95 p-6">
              <h2 className="font-display text-lg font-bold text-white">
                Direct Channels
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Connect directly via LinkedIn or explore my repositories on
                GitHub.
              </p>

              <div className="mt-5 space-y-3">
                <a
                  href={profile.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm font-medium text-white transition-colors hover:border-teal-400/40 hover:bg-teal-400/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <LinkedInIcon className="h-4 w-4 text-teal-300" />
                    LinkedIn
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-slate-400" />
                </a>

                <a
                  href={profile.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm font-medium text-white transition-colors hover:border-teal-400/40 hover:bg-teal-400/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <GitHubIcon className="h-4 w-4 text-teal-300" />
                    GitHub (@harshil962)
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-slate-400" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
