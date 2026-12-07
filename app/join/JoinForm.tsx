"use client";
import { useState, useRef, type FormEvent } from "react";
import {
  partners,
  fieldsFor,
  parseJoin,
  type Partner,
  type Field,
} from "./fields";
import { validate } from "../contactus/enquiry";
const icons: Record<string, string> = {
  vehicle: "/media/join/vehicle.svg",
  phone: "/media/join/phone.svg",
  city: "/media/join/city.svg",
  email: "/media/join/email.svg",
  count: "/media/join/count.svg",
  name: "/media/join/name.svg",
  message: "/media/join/message.svg",
};
function Input({
  field: f,
  wheels,
  change,
}: {
  field: Field;
  wheels: string;
  change: (value: string) => void;
}) {
  const attrs = {
    name: f.name,
    required: f.required,
    "aria-label":
      f.name === "phone"
        ? "Phone number"
        : f.name === "email"
          ? "Email address"
          : f.label,
  };
  if (f.kind === "radio" || f.kind === "checks")
    return (
      <fieldset className="join-options">
        <legend>{f.label}</legend>
        {f.options?.map((x, i) => (
          <label key={x}>
            <input
              type={f.kind === "radio" ? "radio" : "checkbox"}
              name={f.name}
              value={x}
              defaultChecked={f.kind === "radio" && i === 0}
              onChange={f.name === "wheels" ? () => change(x) : undefined}
            />
            {x}
          </label>
        ))}
      </fieldset>
    );
  if (f.kind === "select")
    return (
      <select
        key={f.name === "oem" ? wheels : f.name}
        {...attrs}
        defaultValue=""
      >
        <option value="" disabled>
          {f.label}
        </option>
        {f.options?.map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
    );
  if (f.kind === "textarea")
    return <textarea {...attrs} placeholder={f.label} maxLength={2000} />;
  return (
    <input
      {...attrs}
      placeholder={f.label}
      type={f.kind}
      min={f.kind === "number" ? 0 : undefined}
      maxLength={254}
      autoComplete={
        ["name", "email", "tel"].includes(f.kind) ? f.kind : undefined
      }
    />
  );
}
function Application({
  partner,
  preview,
  onBusy,
}: {
  partner: Partner;
  preview: boolean;
  onBusy: (b: boolean) => void;
}) {
  const [wheels, setWheels] = useState("2 Wheeler"),
    [status, setStatus] = useState(""),
    [busy, setBusy] = useState(false);
  const lock = useRef(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (lock.current) return;
    const form = event.currentTarget,
      values = new FormData(form);
    const data = parseJoin({
      ...Object.fromEntries(values),
      partner,
      investment: values.getAll("investment"),
    });
    if (!data) {
      const errors = validate({
        email: String(values.get("email")),
        phone: String(values.get("phone")),
        message: String(values.get("message") ?? ""),
      });
      setStatus(
        Object.values(errors)[0] ?? "Please check the required fields.",
      );
      const key = Object.keys(errors)[0];
      if (key) (form.elements.namedItem(key) as HTMLElement)?.focus();
      return;
    }
    if (preview) {
      setStatus("Preview only. Your details are valid. Nothing was sent.");
      return;
    }
    lock.current = true;
    setBusy(true);
    onBusy(true);
    setStatus("Sending enquiry…");
    try {
      const response = await fetch("/api/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        signal: AbortSignal.timeout(12000),
      });
      if (response.status === 503)
        setStatus(
          "Delivery is unavailable. Please email info@indofastenergy.com.",
        );
      else if (response.ok && (await response.json()).accepted === true) {
        form.reset();
        setWheels("2 Wheeler");
        setStatus("Thank you. Your enquiry has been accepted.");
      } else throw Error();
    } catch {
      setStatus("We could not confirm delivery. Please try again.");
    } finally {
      lock.current = false;
      setBusy(false);
      onBusy(false);
    }
  }
  return (
    <form
      method="post"
      action="/api/join"
      aria-label={partner + " enquiry"}
      onSubmit={submit}
      onChange={() => setStatus("")}
      data-motion="partner-form"
    >
      <fieldset disabled={busy} className="join-fields">
        {fieldsFor(partner, wheels).map((f) => (
          <div className="join-field" key={f.name}>
            <img src={icons[f.icon]} alt="" />
            <Input field={f} wheels={wheels} change={setWheels} />
          </div>
        ))}
        <button type="submit">{busy ? "Sending…" : "Send Enquiry"}</button>
      </fieldset>
      <p role="status">{status}</p>
    </form>
  );
}
export function JoinForm({ preview = false }: { preview?: boolean }) {
  const [partner, choose] = useState<Partner>("Individuals"),
    [busy, setBusy] = useState(false);
  return (
    <section className="join-application">
      <p id="partner-label">Select Partner Type:</p>
      <div className="join-tabs" role="group" aria-labelledby="partner-label">
        {partners.map((x) => (
          <button
            key={x}
            aria-pressed={partner === x}
            disabled={busy}
            type="button"
            onClick={() => choose(x)}
          >
            {x}
          </button>
        ))}
      </div>
      {partners.map((x) => (
        <div hidden={partner !== x} key={x}>
          <Application partner={x} preview={preview} onBusy={setBusy} />
        </div>
      ))}
    </section>
  );
}
