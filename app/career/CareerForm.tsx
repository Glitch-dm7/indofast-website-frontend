"use client";
import { useRef, useState, type FormEvent } from "react";
import { parseCareer, careerErrors } from "./enquiry";
import { phoneInputProps } from "../shared/phone";
import { submitEnquiry, enquirySuccessMessage, focusEnquiryError } from "../shared/submitEnquiry";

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
    label: "9876543210",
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
  const [errors, setErrors] = useState<Record<string, string>>({});
  const lock = useRef(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (lock.current) return;
    const form = event.currentTarget;
    const data = parseCareer(Object.fromEntries(new FormData(form)));
    if (!data) return;
    const problems = careerErrors(data);
    setErrors(problems);
    const [firstError] = Object.entries(problems);
    if (firstError) {
      setFeedback(firstError[1]);
      (form.elements.namedItem(firstError[0]) as HTMLElement)?.focus();
      return;
    }
    lock.current = true;
    setBusy(true);
    setFeedback("Sending enquiry…");
    try {
      const result = await submitEnquiry("/api/career", data, "CAREER");
      if (result.accepted) {
        form.reset();
        setFeedback(enquirySuccessMessage(result.reference));
      } else {
        setFeedback(result.message);
        setErrors(result.errors);
        focusEnquiryError(form, result.errors);
      }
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
      onChange={(event) => {
        setFeedback("");
        const target = event.target;
        if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
          setErrors((old) => Object.fromEntries(Object.entries(old).filter(([key]) => key !== target.name)));
        }
      }}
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
                aria-invalid={Boolean(errors[name])}
                aria-describedby={errors[name] ? `career-${name}-error` : undefined}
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
                maxLength={name === "name" ? 100 : name === "email" ? 254 : phoneInputProps.maxLength}
                {...(name === "phone" ? phoneInputProps : {})}
                required={name !== "phone"}
                readOnly={busy}
                aria-invalid={Boolean(errors[name])}
                aria-describedby={errors[name] ? `career-${name}-error` : undefined}
              />
            )}
            {errors[name] && <small id={`career-${name}-error`}>{errors[name]}</small>}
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
