"use client";
import { useRef, useState, type FormEvent } from "react";
import { parseCareer, careerErrors } from "./enquiry";

const fields = [
  { name: "name", label: "Name", type: "text", icon: "/media/join/name.svg" },
  {
    name: "email",
    label: "Email ID",
    type: "email",
    icon: "/media/contact/email.svg",
  },
  {
    name: "phone",
    label: "+91-000 000 0000",
    type: "tel",
    icon: "/media/contact/call.svg",
  },
  {
    name: "message",
    label: "Message",
    type: "textarea",
    icon: "/media/contact/comment.svg",
  },
] as const;

export function CareerForm() {
  const [feedback, setFeedback] = useState("");
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (lock.current) return;
    const form = event.currentTarget;
    const data = parseCareer(Object.fromEntries(new FormData(form)));
    if (!data) return;
    const [firstError] = Object.entries(careerErrors(data));
    if (firstError) {
      setFeedback(firstError[1]);
      (form.elements.namedItem(firstError[0]) as HTMLElement)?.focus();
      return;
    }
    lock.current = true;
    setBusy(true);
    setFeedback("Sending enquiry…");
    try {
      const response = await fetch("/api/career", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        signal: AbortSignal.timeout(12000),
      });
      if (response.ok && (await response.json()).accepted === true) {
        form.reset();
        setFeedback("Thank you. Your enquiry has been accepted.");
      } else {
        setFeedback(
          "Delivery is unavailable. Please email careers@indofastenergy.com.",
        );
      }
    } catch {
      setFeedback(
        "We could not confirm delivery. Please try again or email careers@indofastenergy.com.",
      );
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return (
    <form
      className="enquiry"
      method="post"
      action="/api/career"
      onSubmit={submit}
      onChange={() => setFeedback("")}
      aria-labelledby="career-query"
    >
      <h2 id="career-query">Have a query. Write to us.</h2>
      {fields.map(({ name, label, type, icon }) => (
        <div key={name} className="enquiry-field">
          <img src={icon} alt="" />
          <div>
            {type === "textarea" ? (
              <textarea
                name={name}
                placeholder={label}
                aria-label={label}
                maxLength={2000}
                readOnly={busy}
              />
            ) : (
              <input
                name={name}
                type={type}
                placeholder={label}
                aria-label={
                  name === "phone" ? "Phone number (optional)" : label
                }
                autoComplete={type === "text" ? "name" : type}
                maxLength={name === "name" ? 100 : name === "email" ? 254 : 32}
                required={name !== "phone"}
                readOnly={busy}
              />
            )}
          </div>
        </div>
      ))}
      <button type="submit" disabled={busy} data-motion="enquiry-submit">
        {busy ? "Sending…" : "Submit"}
      </button>
      <p role="status" data-motion="enquiry-status">
        {feedback}
      </p>
    </form>
  );
}
