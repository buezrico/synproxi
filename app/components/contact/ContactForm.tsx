"use client";

import { useState, type FormEvent } from "react";
import { CONTACT_EMAIL } from "../../lib/site";

const projectTypes = [
  "Web Development",
  "Mobile App",
  "UI/UX Design",
  "Custom Software / AI",
  "Not sure yet",
];

const budgetRanges = [
  "$10k - $25k",
  "$25k - $50k",
  "$50k - $100k",
  "$100k+",
];

export default function ContactForm() {
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());

    setSending(true);
    setError(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error ?? "Your message couldn't be sent.");
      }
      form.reset();
      setSubmitted(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Your message couldn't be sent."
      );
    } finally {
      setSending(false);
    }
  }

  if (submitted) {
    return (
      <div className="bg-surface-container-low rounded-xl p-12 border border-outline-variant/10 shadow-2xl text-center space-y-6">
        <span className="material-symbols-outlined text-primary text-6xl">
          check_circle
        </span>
        <h3 className="font-headline text-3xl font-bold">Message sent.</h3>
        <p className="text-on-surface-variant text-lg max-w-md mx-auto">
          We&apos;ll review your project details and get back to you within 24
          business hours.
        </p>
        <button
          onClick={() => setSubmitted(false)}
          className="text-primary font-mono text-sm underline underline-offset-4 hover:opacity-80 transition-opacity"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <div className="bg-surface-container-low rounded-xl p-8 border border-outline-variant/10 shadow-2xl">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Honeypot: hidden from people, catches spam bots */}
        <div aria-hidden="true" className="hidden">
          <label>
            Website
            <input type="text" name="website" tabIndex={-1} autoComplete="off" />
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs text-on-surface-variant/80 ml-1">
              NAME
            </label>
            <input
              type="text"
              name="name"
              required
              autoComplete="name"
              placeholder="John Doe"
              className="w-full bg-surface-container-lowest border-outline-variant/20 rounded-lg py-3 px-4 focus:ring-1 focus:ring-primary focus:border-primary text-on-surface transition-all placeholder:text-outline/40"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs text-on-surface-variant/80 ml-1">
              EMAIL
            </label>
            <input
              type="email"
              name="email"
              required
              autoComplete="email"
              placeholder="john@company.com"
              className="w-full bg-surface-container-lowest border-outline-variant/20 rounded-lg py-3 px-4 focus:ring-1 focus:ring-primary focus:border-primary text-on-surface transition-all placeholder:text-outline/40"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs text-on-surface-variant/80 ml-1">
              COMPANY
            </label>
            <input
              type="text"
              name="company"
              autoComplete="organization"
              placeholder="Acme Inc."
              className="w-full bg-surface-container-lowest border-outline-variant/20 rounded-lg py-3 px-4 focus:ring-1 focus:ring-primary focus:border-primary text-on-surface transition-all placeholder:text-outline/40"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs text-on-surface-variant/80 ml-1">
              PROJECT TYPE
            </label>
            <select
              name="projectType"
              className="w-full bg-surface-container-lowest border-outline-variant/20 rounded-lg py-3 px-4 focus:ring-1 focus:ring-primary focus:border-primary text-on-surface transition-all"
            >
              {projectTypes.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs text-on-surface-variant/80 ml-1">
            BUDGET RANGE
          </label>
          <select
            name="budget"
            className="w-full bg-surface-container-lowest border-outline-variant/20 rounded-lg py-3 px-4 focus:ring-1 focus:ring-primary focus:border-primary text-on-surface transition-all"
          >
            {budgetRanges.map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-xs text-on-surface-variant/80 ml-1">
            MESSAGE
          </label>
          <textarea
            name="message"
            required
            rows={5}
            placeholder="Tell us about your project requirements..."
            className="w-full bg-surface-container-lowest border-outline-variant/20 rounded-lg py-3 px-4 focus:ring-1 focus:ring-primary focus:border-primary text-on-surface transition-all placeholder:text-outline/40"
          />
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-on-surface"
          >
            {error} Please try again, or email us at{" "}
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="text-primary underline underline-offset-4"
            >
              {CONTACT_EMAIL}
            </a>
            .
          </p>
        )}

        <div className="pt-4">
          <button
            type="submit"
            disabled={sending}
            className="w-full disabled:opacity-60 disabled:cursor-not-allowed bg-gradient-to-br from-primary to-primary-container text-on-primary-container py-4 rounded-lg font-headline font-bold text-lg hover:opacity-95 transition-all shadow-[0_8px_32px_rgba(255,255,255,0.08)] flex justify-center items-center gap-3"
          >
            <span>{sending ? "Sending..." : "Send Message"}</span>
            <span className="material-symbols-outlined text-xl">send</span>
          </button>
          <p className="mt-4 text-center text-xs text-outline">
            Response time: Usually within 24 business hours.
          </p>
        </div>
      </form>
    </div>
  );
}
