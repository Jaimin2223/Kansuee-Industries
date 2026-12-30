"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, CircleAlert, CircleCheck, LoaderCircle } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { whatsappLink } from "@/data/products";
import { checkContact, checkContactField, contactFields, contactLimits, emptyContact, fullPhone, trimContact, type ContactErrors, type ContactField, type ContactValues } from "@/lib/contact-form";
import { CountryCode } from "./country-code";
import { easeOut, useReducedMotion } from "./site-shell";

type Status = "idle" | "sending" | "sent" | "failed";

const inputs: { field: Exclude<ContactField, "message" | "country">; label: string; required?: boolean; type: string; autoComplete: string; inputMode?: "email" | "tel" }[] = [
  { field: "name", label: "Full Name", required: true, type: "text", autoComplete: "name" },
  { field: "company", label: "Company Name", type: "text", autoComplete: "organization" },
  { field: "email", label: "Email Address", required: true, type: "email", autoComplete: "email", inputMode: "email" },
  { field: "phone", label: "Phone Number", required: true, type: "tel", autoComplete: "tel-national", inputMode: "tel" },
];

const asMessage = (values: ContactValues) => {
  const { name, company, email, message } = values;
  return ["Hello Kansuee, I have an enquiry.", `Name: ${name}`, company && `Company: ${company}`, `Email: ${email}`, `Phone: ${fullPhone(values)}`, `Message: ${message}`].filter(Boolean).join("\n");
};

export function ContactForm() {
  const reduce = useReducedMotion();
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState(emptyContact);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const sending = status === "sending";

  function change(field: ContactField, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    // A shown error follows the correction and leaves once the value is valid.
    if (errors[field]) setErrors((current) => ({ ...current, [field]: checkContactField(field, value, values.country) }));
    if (status === "sent" || status === "failed") setStatus("idle");
  }

  function chooseCountry(country: string) {
    setValues((current) => ({ ...current, country }));
    // The same number can be right for one country and wrong for another.
    if (errors.phone) setErrors((current) => ({ ...current, phone: checkContactField("phone", values.phone, country) }));
    if (status === "sent" || status === "failed") setStatus("idle");
  }

  function leave(field: ContactField) {
    // Empty fields wait for the submit, so tabbing through shows no errors.
    if (values[field].trim()) setErrors((current) => ({ ...current, [field]: checkContactField(field, values[field], values.country) }));
  }

  function show(found: ContactErrors) {
    setErrors(found);
    const first = contactFields.find((field) => found[field]);
    const field = first ? formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`) : null;
    // Opening the messages would interrupt a smooth scroll, so go straight to the field.
    field?.focus({ preventScroll: true });
    field?.scrollIntoView({ block: "nearest", behavior: "instant" });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const website = String(new FormData(event.currentTarget).get("website") ?? "");
    const trimmed = trimContact(values);
    setValues(trimmed);
    const found = checkContact(trimmed);
    if (Object.keys(found).length) {
      setStatus("idle");
      show(found);
      return;
    }

    setErrors({});
    setStatus("sending");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...trimmed, website }),
        signal: AbortSignal.timeout(20_000),
      });
      const result = await response.json().catch(() => null);
      if (response.ok && result?.ok) {
        setValues(emptyContact);
        setStatus("sent");
      } else if (response.status === 422 && result?.errors) {
        setStatus("idle");
        show(result.errors);
      } else setStatus("failed");
    } catch {
      setStatus("failed");
    }
  }

  const appear = {
    initial: { opacity: 0, height: 0 },
    animate: { opacity: 1, height: "auto" },
    exit: { opacity: 0, height: 0 },
    transition: { duration: reduce ? 0 : 0.25, ease: easeOut },
  };
  const control = (field: ContactField, required = false) => ({
    id: `contact-${field}`,
    name: field,
    value: values[field],
    maxLength: contactLimits[field],
    readOnly: sending,
    "aria-required": required,
    "aria-invalid": Boolean(errors[field]),
    "aria-describedby": errors[field] ? `contact-${field}-error` : undefined,
    onBlur: () => leave(field),
  });
  const error = (field: ContactField) => (
    <AnimatePresence initial={false}>
      {errors[field] && (
        <motion.div className="ct-error" {...appear}>
          <p id={`contact-${field}-error`}>{errors[field]}</p>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <form ref={formRef} className="ct-form" noValidate onSubmit={submit} aria-busy={sending}>
      <div className="ct-fields">
        {inputs.map(({ field, label, required, ...input }) => (
          <div key={field} className={field === "phone" ? "ct-phone" : undefined}>
            {field === "phone" && <CountryCode value={values.country} disabled={sending} onChange={chooseCountry} />}
            <div>
              <div className="ct-field">
                <input {...control(field, required)} {...input} placeholder=" " onChange={(event) => change(field, event.target.value)} />
                <label htmlFor={`contact-${field}`}>{label}{required && " *"}</label>
              </div>
              {error(field)}
            </div>
          </div>
        ))}
        <div className="ct-wide">
          <div className="ct-field ct-field-message">
            <textarea {...control("message", true)} placeholder="Write your message here..." onChange={(event) => change("message", event.target.value)} />
            <label htmlFor="contact-message">Your Message *</label>
          </div>
          {error("message")}
        </div>
      </div>
      <div className="ct-trap" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <button type="submit" className="ct-submit" disabled={sending}>
        {sending ? <>Sending… <LoaderCircle aria-hidden="true" className="animate-spin" /></> : <>Submit Inquiry <ArrowRight aria-hidden="true" /></>}
      </button>
      <div aria-live="polite">
        <AnimatePresence initial={false} mode="wait">
          {status === "sent" && (
            <motion.div key="sent" className="ct-result" {...appear}>
              <p role="status"><CircleCheck aria-hidden="true" /><span><strong>Thank you. Your inquiry has been sent.</strong> Our team will get back to you soon.</span></p>
            </motion.div>
          )}
          {status === "failed" && (
            <motion.div key="failed" className="ct-result" data-failed {...appear}>
              <p role="alert"><CircleAlert aria-hidden="true" /><span><strong>Your inquiry could not be sent.</strong> Your details are still here, so you can try again, or <a href={whatsappLink(asMessage(values))} target="_blank" rel="noopener noreferrer">send this message on WhatsApp</a>.</span></p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </form>
  );
}
