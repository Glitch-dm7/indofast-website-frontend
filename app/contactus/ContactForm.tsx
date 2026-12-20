"use client";
import { useState, useRef, type FormEvent } from "react";
import { parseEnquiry, validate, type Errors } from "./enquiry";
import { phoneInputProps } from "../shared/phone";
import { submitEnquiry, enquirySuccessMessage, focusEnquiryError } from "../shared/submitEnquiry";
const fields = [
  {
    name: "email",
    label: "Email address",
    placeholder: "person@mail.com",
    icon: "/media/contact/email.svg",
    max: 254,
  },
  {
    name: "phone",
    label: "Phone number",
    placeholder: "9876543210",
    icon: "/media/contact/call.svg",
    max: phoneInputProps.maxLength,
  },
  {
    name: "message",
    label: "Comment (optional)",
    placeholder: "Add Comment",
    icon: "/media/contact/comment.svg",
    max: 2000,
  },
] as const;
const feedback = {
  idle: "",
  sending: "Sending enquiry…",
  preview: "Preview only. Your details are valid. Nothing was sent.",
};
export function ContactForm({ preview = false }: { preview?: boolean }) {
  const [state, setState] = useState<keyof typeof feedback>("idle"),
    [errors, setErrors] = useState<Errors>({});
  const [ready, setReady] = useState(false);
  const [resultMessage, setResultMessage] = useState("");
  const locked = useRef(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (locked.current) return;
    setResultMessage("");
    const form = e.currentTarget;
    const data = parseEnquiry(Object.fromEntries(new FormData(form)));
    if (!data) return;
    const problems = validate(data);
    setErrors(problems);
    const first = Object.keys(problems)[0];
    if (first) {
      setState("idle");
      (form.elements.namedItem(first) as HTMLElement).focus();
      return;
    }
    if (preview) {
      setState("preview");
      return;
    }
    locked.current = true;
    setState("sending");
    try {
      const result = await submitEnquiry("/api/contact", data, "CONTACT");
      setState("idle");
      if (result.accepted) {
        form.reset();
        setResultMessage(enquirySuccessMessage(result.reference));
      } else {
        setErrors(result.errors);
        setResultMessage(result.message);
        focusEnquiryError(form, result.errors);
      }
    } finally {
      locked.current = false;
    }
  }
  return (
    <form
      ref={(node) => {
        if (node && !ready) setReady(true);
      }}
      className="enquiry"
      method="post"
      action="/api/contact"
      onSubmit={submit}
      noValidate
      aria-labelledby="enquiry-title"
    >
      <h2 id="enquiry-title">
        Have a query.
        <br />
        Write to us.
      </h2>
      {fields.map((f) => {
        const props = {
          name: f.name,
          placeholder: f.placeholder,
          "aria-label": f.label,
          "aria-invalid": Boolean(errors[f.name]),
          "aria-describedby": errors[f.name] ? f.name + "-error" : undefined,
          readOnly: state === "sending",
          maxLength: f.max,
          onChange: () => {
            setErrors((old) => ({ ...old, [f.name]: undefined }));
            setState("idle");
            setResultMessage("");
          },
        };
        return (
          <div className="enquiry-field" key={f.name}>
            <img src={f.icon} alt="" />
            <div>
              {f.name === "message" ? (
                <textarea {...props} />
              ) : (
                <input
                  {...props}
                  type={f.name === "phone" ? "tel" : "email"}
                  autoComplete={f.name === "phone" ? "tel-national" : "email"}
                  {...(f.name === "phone" ? phoneInputProps : {})}
                  required
                />
              )}
              {errors[f.name] && (
                <small id={f.name + "-error"}>{errors[f.name]}</small>
              )}
            </div>
          </div>
        );
      })}
      <button
        data-motion="enquiry-submit"
        type="submit"
        disabled={!ready || state === "sending"}
      >
        {state === "sending" ? "Sending…" : "Send Enquiry"}
      </button>
      <p role="status" data-motion="enquiry-status">
        {resultMessage || feedback[state]}
      </p>
      <noscript>
        Please enable JavaScript or email info@indofastenergy.com.
      </noscript>
    </form>
  );
}
