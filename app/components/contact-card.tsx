"use client";

import { useRef, useState, type FormEvent, type PointerEvent } from "react";
import styles from "./contact-card.module.css";

const EMAIL = "mugisteve80@gmail.com";
const PHONE = "+254794453738";
const REQUIRED_FIELDS = ["name", "topic", "message", "email"] as const;

type RequiredField = (typeof REQUIRED_FIELDS)[number];
type FieldName = RequiredField | "company";

type ContactValues = Record<FieldName, string>;

const INITIAL_VALUES: ContactValues = {
  name: "",
  company: "",
  topic: "",
  message: "",
  email: "",
};

export default function ContactCard() {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [invalidFields, setInvalidFields] = useState<FieldName[]>([]);
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState("");
  const [mailtoHref, setMailtoHref] = useState("");
  const [messageToCopy, setMessageToCopy] = useState("");
  const [copyStatus, setCopyStatus] = useState("");
  const fieldRefs = useRef<
    Record<RequiredField, HTMLInputElement | HTMLSelectElement | null>
  >({
    name: null,
    topic: null,
    message: null,
    email: null,
  });
  const cardRef = useRef<HTMLDivElement>(null);

  const updateValue = (field: FieldName, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setInvalidFields((current) => current.filter((item) => item !== field));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending) return;

    const missing = REQUIRED_FIELDS.filter((field) => {
      const fieldValue = values[field].trim();
      return (
        !fieldValue ||
        (field === "email" && !fieldRefs.current.email?.checkValidity())
      );
    });

    setInvalidFields(missing);
    if (missing.length > 0) {
      setSent(false);
      setMailtoHref("");
      setStatus("Fill in the highlighted blanks with a valid email.");
      fieldRefs.current[missing[0]]?.focus();
      return;
    }

    const value = (field: FieldName) => values[field].trim();
    const message = `Hello Steve, my name is ${value("name")}${value("company") ? `, and I work for ${value("company")}` : ""}. I’m getting in touch about ${value("topic")}. ${value("message")}\n\nMy email is ${value("email")}`;
    const subject = encodeURIComponent(`Portfolio message from ${value("name")}`);
    const body = encodeURIComponent(message);
    const honeypot = new FormData(event.currentTarget).get("website");

    setMessageToCopy(message);
    setMailtoHref(`mailto:${EMAIL}?subject=${subject}&body=${body}`);
    setStatus("");
    setCopyStatus("");
    setSent(false);
    setSending(true);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          website: typeof honeypot === "string" ? honeypot : "",
        }),
      });
      const result: unknown = await response.json();

      if (!response.ok) {
        const errorMessage =
          typeof result === "object" &&
          result !== null &&
          "message" in result &&
          typeof result.message === "string"
            ? result.message
            : "Couldn’t send your message. Please try again or use the email link below.";
        throw new Error(errorMessage);
      }

      setSent(true);
      setStatus("");
    } catch (error) {
      setStatus(
        error instanceof Error
          ? error.message
          : "Couldn’t send your message. Please try again or use the email link below.",
      );
    } finally {
      setSending(false);
    }
  };

  const copyMessage = async () => {
    try {
      if (!navigator.clipboard) {
        throw new Error("Clipboard access is unavailable.");
      }
      await navigator.clipboard.writeText(messageToCopy);
      setCopyStatus("Copied.");
    } catch {
      setCopyStatus("Copy failed. Allow clipboard access and try again.");
    }
  };

  const tiltCard = (event: PointerEvent<HTMLDivElement>) => {
    if (
      !window.matchMedia(
        "(hover: hover) and (prefers-reduced-motion: no-preference)",
      ).matches
    ) {
      return;
    }

    const bounds = event.currentTarget.getBoundingClientRect();
    const rotateY = ((event.clientX - bounds.left) / bounds.width - 0.5) * 3;
    const rotateX = (0.5 - (event.clientY - bounds.top) / bounds.height) * 3;
    event.currentTarget.style.transform = `rotateY(${rotateY}deg) rotateX(${rotateX}deg)`;
  };

  const resetTilt = () => {
    if (cardRef.current) cardRef.current.style.transform = "";
  };

  return (
    <div className={styles.frame}>
      <div
        ref={cardRef}
        className={`${styles.card}${sent ? ` ${styles.sent}` : ""}`}
        onPointerMove={tiltCard}
        onPointerLeave={resetTilt}
      >
        <div className={styles.main}>
          <div className={styles.top}>
            <p className={styles.definition}>
              Message / noun (from Latin missus · sent ·), a few words shared to
              inform, connect or spark a reply. Sometimes, the start of a good
              conversation.
            </p>
            <div className={styles.left}>
              <div className={styles.brand}>mugistudio</div>
              <h1 className={styles.heading}>
                Leave us <span>a message</span>
              </h1>
            </div>
            <form className={styles.form} noValidate onSubmit={handleSubmit}>
              <div className={styles.honeypot} aria-hidden="true">
                <label htmlFor="contact-website">Leave this field empty</label>
                <input
                  id="contact-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                />
              </div>
              <p>
                Hello Steve, my name is{" "}
                <input
                  ref={(element) => {
                    fieldRefs.current.name = element;
                  }}
                  id="contact-name"
                  name="name"
                  maxLength={100}
                  placeholder="your full name"
                  aria-label="Your name"
                  autoComplete="name"
                  required
                  value={values.name}
                  className={invalidFields.includes("name") ? styles.invalid : ""}
                  aria-invalid={invalidFields.includes("name")}
                  style={{ width: `${Math.max(16, values.name.length + 2)}ch` }}
                  onChange={(event) => updateValue("name", event.target.value)}
                />
                , and I work for{" "}
                <input
                  id="contact-company"
                  name="company"
                  maxLength={120}
                  placeholder="your company"
                  aria-label="Company (optional)"
                  value={values.company}
                  className={
                    invalidFields.includes("company") ? styles.invalid : ""
                  }
                  style={{
                    width: `${Math.max(16, values.company.length + 2)}ch`,
                  }}
                  onChange={(event) => updateValue("company", event.target.value)}
                />{" "}
                and I’m getting in touch about{" "}
                <select
                  ref={(element) => {
                    fieldRefs.current.topic = element;
                  }}
                  id="contact-topic"
                  name="topic"
                  aria-label="Topic"
                  required
                  value={values.topic}
                  className={invalidFields.includes("topic") ? styles.invalid : ""}
                  aria-invalid={invalidFields.includes("topic")}
                  onChange={(event) => updateValue("topic", event.target.value)}
                >
                  <option value="">choose a topic</option>
                  <option value="a new project">a new project</option>
                  <option value="a collaboration">a collaboration</option>
                  <option value="something else">something else</option>
                </select>
                . Here’s a little more about what I have in mind:{" "}
                <input
                  ref={(element) => {
                    fieldRefs.current.message = element;
                  }}
                  id="contact-message"
                  name="message"
                  maxLength={2000}
                  placeholder="your message"
                  aria-label="Your message"
                  required
                  value={values.message}
                  className={
                    invalidFields.includes("message") ? styles.invalid : ""
                  }
                  aria-invalid={invalidFields.includes("message")}
                  style={{
                    width: `${Math.max(16, values.message.length + 2)}ch`,
                  }}
                  onChange={(event) => updateValue("message", event.target.value)}
                />
                .
              </p>
              <p>
                P.S. Almost forgot! My email is{" "}
                <input
                  ref={(element) => {
                    fieldRefs.current.email = element;
                  }}
                  id="contact-email"
                  name="email"
                  type="email"
                  maxLength={254}
                  placeholder="your email here"
                  aria-label="Your email"
                  autoComplete="email"
                  required
                  value={values.email}
                  className={invalidFields.includes("email") ? styles.invalid : ""}
                  aria-invalid={invalidFields.includes("email")}
                  style={{ width: `${Math.max(16, values.email.length + 2)}ch` }}
                  onChange={(event) => updateValue("email", event.target.value)}
                />
              </p>
              <button
                className={styles.submitButton}
                type="submit"
                disabled={sending}
              >
                {sending ? "Sending…" : "Stamp & send →"}
              </button>
              <p className={styles.note} role="status">
                {sent ? (
                  "Sent. I’ll write back soon."
                ) : (
                  <>
                    {status}
                    {status && mailtoHref && (
                      <>
                        {" "}
                        <a href={mailtoHref}>Open your email app</a> to send it, or{" "}
                        <button
                          className={styles.copyButton}
                          type="button"
                          onClick={copyMessage}
                        >
                          copy the message
                        </button>
                        {copyStatus && <span> {copyStatus}</span>}
                      </>
                    )}
                  </>
                )}
              </p>
            </form>
          </div>
          <a className={styles.phone} href={`tel:${PHONE}`}>
            {PHONE}
          </a>
          <a className={styles.email} href={`mailto:${EMAIL}`}>
            <span>{EMAIL}</span>
            <b aria-hidden="true">↗</b>
          </a>
        </div>
        <div className={styles.stub}>
          <div className={styles.codes}>
            <img
              className={styles.qr}
              src="/qr-email.svg"
              alt="QR code to email Steve"
            />
            <i className={styles.bar} aria-hidden="true" />
            <i className={`${styles.bar} ${styles.coloredBar}`} aria-hidden="true" />
          </div>
          <div className={styles.stamp} aria-hidden="true">
            STAMPED
          </div>
        </div>
      </div>
    </div>
  );
}
