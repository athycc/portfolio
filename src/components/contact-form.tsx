"use client";
import { useState } from "react";
import { email } from "@/data/portfolio";
import { RevealCopy } from "./reveal-words";

export function ContactForm() {
  const [status, setStatus] = useState("");
  const [copied, setCopied] = useState("");
  const [draft, setDraft] = useState("");
  return (
    <div>
      <form
        className="contact-form"
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const name = String(data.get("name") || "").trim(),
            sender = String(data.get("email") || "").trim(),
            message = String(data.get("message") || "").trim();
          if (!name || !message) {
            setStatus("Please add your name and message.");
            return;
          }
          const href =
            "mailto:" +
            email +
            "?subject=" +
            encodeURIComponent("Portfolio enquiry from " + name) +
            "&body=" +
            encodeURIComponent("Name: " + name + "\nEmail: " + sender + "\n\n" + message);
          setDraft(href);
          window.location.href = href;
          setStatus(
            "Your email draft is ready. Please send it in your email app; this form does not send it automatically.",
          );
        }}
      >
        <label>
          <RevealCopy text="Your name" />
          <input name="name" aria-label="Your name" required autoComplete="name" maxLength={120} />
        </label>
        <label>
          <RevealCopy text="Your email" />
          <input
            name="email"
            aria-label="Your email"
            type="email"
            required
            autoComplete="email"
            maxLength={200}
          />
        </label>
        <label>
          <RevealCopy text="A little about your idea" />
          <textarea
            name="message"
            aria-label="A little about your idea"
            required
            rows={4}
            maxLength={4000}
          />
        </label>
        <button type="submit">
          <RevealCopy text="Open email draft" />
        </button>
        <p className="form-note">
          <RevealCopy text="A short note is a good place to start. This opens your email app." />
        </p>
        <div className="form-status" role="status">
          {status && (
            <>
              <img
                className="confirmation-character"
                src="/desk/cutouts/footer-head.webp"
                alt=""
                width="90"
                height="90"
              />
              <p>{status}</p>
            </>
          )}
        </div>
      </form>
      {draft && (
        <p className="form-note">
          <a href={draft}>Open prepared email draft again</a>
        </p>
      )}
      <button
        className="copy-button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(email);
            setCopied("Email address copied.");
          } catch {
            setCopied("Copy unavailable. Select the email address above to copy it.");
          }
        }}
      >
        Copy email address
      </button>
      <p className="form-note" role="status">
        {copied}
      </p>
    </div>
  );
}
