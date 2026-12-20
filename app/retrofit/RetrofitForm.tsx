"use client";
import { useState, useRef, type FormEvent } from "react";
import { documents, parseRetrofit, manufactureDateError } from "./enquiry";
import { validate, parseEnquiry } from "../contactus/enquiry";
import { phoneInputProps } from "../shared/phone";
import { submitEnquiry, enquirySuccessMessage, focusEnquiryError } from "../shared/submitEnquiry";
const fields = [
  ["name", "Name", "text"],
  ["email", "persona@email.com", "email"],
  ["phone", "9876543210", "tel"],
  ["city", "City", "text"],
  ["model", "Vehicle Make/Model", "text"],
  ["manufactured", "Vehicle Manufacture Date", "date"],
] as const;
export function RetrofitForm({ preview }: { preview: boolean }) {
  const [wheels, setWheels] = useState(2),
    [status, setStatus] = useState(""),
    [busy, setBusy] = useState(false);
  const lock = useRef(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (lock.current) return;
    const form = e.currentTarget,
      f = new FormData(form);
    const input = {
      ...Object.fromEntries(f),
      wheels,
      documents: f.getAll("documents"),
    };
    const result = parseRetrofit(input);
    if (!result) {
      const c = parseEnquiry(input),
        errors = c ? validate(c) : {};
      const dateError = manufactureDateError(f.get("manufactured"));
      setStatus(
        Object.values(errors)[0] ??
          dateError ??
          "Check your name, city, manufacture date and documents.",
      );
      const key =
        Object.keys(errors)[0] ||
        (dateError ? "manufactured" : !String(f.get("name")).trim() ? "name" : "city");
      (form.elements.namedItem(key) as HTMLElement)?.focus();
      return;
    }
    if (preview) {
      setStatus("Preview only. Your details are valid. Nothing was sent.");
      return;
    }
    lock.current = true;
    setBusy(true);
    setStatus("Sending enquiry…");
    try {
      const outcome = await submitEnquiry("/api/retrofit", result, "RETROFIT");
      if (outcome.accepted) {
        form.reset();
        setWheels(2);
        setStatus(enquirySuccessMessage(outcome.reference));
      } else {
        setStatus(outcome.message);
        focusEnquiryError(form, outcome.errors);
      }
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return (
    <form
      method="post"
      action="/api/retrofit"
      className="retro-form"
      aria-labelledby="write"
      onSubmit={submit}
      onChange={() => setStatus("")}
    >
      <h3 id="write">Write to us.</h3>
      <fieldset disabled={busy}>
        <div
          className="wheel-switch"
          data-motion="wheeler-select"
          data-wheels={wheels}
          role="group"
          aria-label="Vehicle type"
        >
          {[2, 3].map((x) => (
            <button
              key={x}
              type="button"
              aria-pressed={wheels === x}
              onClick={() => {
                setWheels(x);
                setStatus("");
              }}
            >
              {x} Wheeler
            </button>
          ))}
        </div>
        {fields.map(([key, hint, type]) => (
          <input
            aria-label={
              key === "phone"
                ? "Phone number"
                : key === "email"
                  ? "Email address"
                  : hint
            }
            key={key}
            type={type}
            placeholder={hint}
            name={key}
            required={key !== "model"}
            maxLength={key === "email" ? 254 : key === "phone" ? phoneInputProps.maxLength : 100}
            {...(key === "phone" ? phoneInputProps : {})}
          />
        ))}
        <fieldset className="documents">
          <legend>Do you have the following documents</legend>
          {documents.map((x) => (
            <label key={x}>
              <input type="checkbox" name="documents" value={x} required />
              {x}
            </label>
          ))}
        </fieldset>
        <textarea
          name="message"
          aria-label="Comment"
          placeholder="Add Comment"
          maxLength={2000}
        />
        <button type="submit">{busy ? "Sending…" : "Send Enquiry"}</button>
      </fieldset>
      <p role="status">{status}</p>
    </form>
  );
}
