import { Resend } from "resend";

const RECIPIENT = "mugisteve80@gmail.com";
const SENDER_ADDRESS = "onboarding@resend.dev";
const TOPICS = ["a new project", "a collaboration", "something else"];
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 5;
const RATE_LIMIT_MAX_KEYS = 10_000;
const rateLimits = new Map<string, { count: number; windowStartedAt: number }>();

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isBoundedString(
  value: unknown,
  minLength: number,
  maxLength: number,
): value is string {
  return (
    typeof value === "string" &&
    value.trim().length >= minLength &&
    value.length <= maxLength
  );
}

function isRateLimited(key: string): boolean {
  const now = Date.now();
  const current = rateLimits.get(key);

  if (!current || now - current.windowStartedAt >= RATE_LIMIT_WINDOW_MS) {
    if (rateLimits.size >= RATE_LIMIT_MAX_KEYS) {
      for (const [storedKey, entry] of rateLimits) {
        if (now - entry.windowStartedAt >= RATE_LIMIT_WINDOW_MS) {
          rateLimits.delete(storedKey);
        }
      }

      if (rateLimits.size >= RATE_LIMIT_MAX_KEYS) {
        const oldestKey = rateLimits.keys().next().value;
        if (oldestKey !== undefined) rateLimits.delete(oldestKey);
      }
    }

    rateLimits.set(key, { count: 1, windowStartedAt: now });
    return false;
  }

  if (current.count >= RATE_LIMIT_MAX_REQUESTS) return true;

  current.count += 1;
  return false;
}

function getRateLimitKey(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  const sourceIp = forwardedFor?.split(",")[0]?.trim();

  return (
    sourceIp ||
    request.headers.get("x-real-ip")?.trim() ||
    "unknown"
  );
}

export async function POST(request: Request) {
  let rawBody: string;

  try {
    rawBody = await request.text();
  } catch {
    return Response.json({ message: "Invalid request." }, { status: 400 });
  }

  if (rawBody.length > 10_000) {
    return Response.json({ message: "Invalid request." }, { status: 413 });
  }

  let payload: unknown;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return Response.json({ message: "Invalid request." }, { status: 400 });
  }

  if (!isRecord(payload)) {
    return Response.json({ message: "Invalid request." }, { status: 400 });
  }

  if (typeof payload.website === "string" && payload.website.trim()) {
    return Response.json({ success: true });
  }

  if (isRateLimited(getRateLimitKey(request))) {
    return Response.json(
      { message: "Too many messages. Please wait a minute and try again." },
      { status: 429, headers: { "Retry-After": "60" } },
    );
  }

  const { name, topic, email, message } = payload;
  const company = payload.company === undefined ? "" : payload.company;
  const validName =
    isBoundedString(name, 1, 100) &&
    !/[\r\n\0]/.test(name);
  const validCompany =
    company === "" ||
    (isBoundedString(company, 0, 120) && !/[\r\n\0]/.test(company));
  const validTopic = typeof topic === "string" && TOPICS.includes(topic);
  const validEmail =
    isBoundedString(email, 3, 254) &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const validMessage =
    isBoundedString(message, 1, 2_000) && !/\0/.test(message);

  if (
    !validName ||
    !validCompany ||
    !validTopic ||
    !validEmail ||
    !validMessage
  ) {
    return Response.json(
      { message: "Please check your entries and try again." },
      { status: 400 },
    );
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("Contact form is missing RESEND_API_KEY.");
    return Response.json(
      {
        message:
          "Email sending is temporarily unavailable. Please use the email link below.",
      },
      { status: 503 },
    );
  }

  const trimmedName = name.trim();
  const senderName = trimmedName.replace(/[\r\n"',<>]/g, "") || "Client";
  const text = [
    `Name: ${trimmedName}`,
    `Company: ${company.trim() || "Not provided"}`,
    `Topic: ${topic}`,
    "",
    "Message:",
    message.trim(),
  ].join("\n");

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: `${senderName} (Portfolio) <${SENDER_ADDRESS}>`,
      to: RECIPIENT,
      replyTo: email.trim(),
      subject: `Portfolio message from ${trimmedName}`,
      text,
    });

    if (error) {
      console.error("Contact form email delivery failed.", error);
      return Response.json(
        {
          message:
            "Couldn’t send your message. Please try again or use the email link below.",
        },
        { status: 502 },
      );
    }
  } catch (error) {
    console.error("Contact form email delivery failed.", error);
    return Response.json(
      {
        message:
          "Couldn’t send your message. Please try again or use the email link below.",
      },
      { status: 502 },
    );
  }

  return Response.json({ success: true });
}
