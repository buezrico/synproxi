import { NextResponse } from "next/server";

// Sends contact form messages by email through Resend (https://resend.com).
// Set these in Vercel > Project > Settings > Environment Variables:
//   RESEND_API_KEY      API key from the Resend dashboard
//   CONTACT_TO_EMAIL    inbox that should receive new leads
//   CONTACT_FROM_EMAIL  sender on a domain verified in Resend,
//                       e.g. "Synproxi Website <website@synproxi.com>"

const MAX_LENGTH = {
  name: 200,
  email: 320,
  company: 200,
  projectType: 100,
  budget: 100,
  message: 5000,
} as const;

type Field = keyof typeof MAX_LENGTH;

function clean(value: unknown, field: Field): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, MAX_LENGTH[field]);
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Honeypot field: real visitors never see or fill it, bots often do.
  if (typeof body.website === "string" && body.website.trim() !== "") {
    return NextResponse.json({ ok: true });
  }

  const data = {
    name: clean(body.name, "name"),
    email: clean(body.email, "email"),
    company: clean(body.company, "company"),
    projectType: clean(body.projectType, "projectType"),
    budget: clean(body.budget, "budget"),
    message: clean(body.message, "message"),
  };

  if (!data.name || !data.message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    return NextResponse.json(
      { error: "Please fill in your name, a valid email and a message." },
      { status: 400 }
    );
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  const from = process.env.CONTACT_FROM_EMAIL;

  if (!apiKey || !to || !from) {
    console.error("Contact form is not configured: missing RESEND_API_KEY, CONTACT_TO_EMAIL or CONTACT_FROM_EMAIL.");
    return NextResponse.json(
      { error: "The form isn't available right now." },
      { status: 503 }
    );
  }

  const rows: [string, string][] = [
    ["Name", data.name],
    ["Email", data.email],
    ["Company", data.company || "-"],
    ["Project type", data.projectType || "-"],
    ["Budget", data.budget || "-"],
  ];

  const text =
    rows.map(([label, value]) => `${label}: ${value}`).join("\n") +
    `\n\nMessage:\n${data.message}`;

  const html =
    `<table cellpadding="4">${rows
      .map(
        ([label, value]) =>
          `<tr><td><strong>${label}</strong></td><td>${escapeHtml(value)}</td></tr>`
      )
      .join("")}</table>` +
    `<p><strong>Message</strong></p><p style="white-space:pre-wrap">${escapeHtml(
      data.message
    )}</p>`;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: to.split(",").map((address) => address.trim()),
        reply_to: data.email,
        subject: `New project enquiry from ${data.name}`,
        text,
        html,
      }),
    });

    if (!res.ok) {
      console.error("Resend error", res.status, await res.text());
      return NextResponse.json(
        { error: "Your message couldn't be sent." },
        { status: 502 }
      );
    }
  } catch (error) {
    console.error("Contact form send failed", error);
    return NextResponse.json(
      { error: "Your message couldn't be sent." },
      { status: 502 }
    );
  }

  return NextResponse.json({ ok: true });
}
