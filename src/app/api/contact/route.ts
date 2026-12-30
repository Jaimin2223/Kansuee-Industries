import { findCountry } from "@/data/countries";
import { checkContact, contactFields, fullPhone, trimContact, type ContactValues } from "@/lib/contact-form";

/*
 * Receives the contact form and passes it to the service in CONTACT_FORM_ENDPOINT
 * (see .env.example). It reports success only once that service has accepted it.
 */
const MAX_BODY = 20_000;
const fail = (status: number, code: string, extra = {}) => Response.json({ ok: false, code, ...extra }, { status });

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY) return fail(413, "too_large");
    body = JSON.parse(text);
    if (typeof body !== "object" || body === null) throw new Error("Not an object");
  } catch {
    return fail(400, "bad_request");
  }

  // Visitors never see this field, so only automated senders fill it in.
  if (body.website) return fail(400, "bad_request");

  const values = trimContact(Object.fromEntries(contactFields.map((field) => [field, typeof body[field] === "string" ? body[field] : ""])) as ContactValues);
  const errors = checkContact(values);
  if (Object.keys(errors).length) return fail(422, "invalid", { errors });

  const endpoint = process.env.CONTACT_FORM_ENDPOINT;
  if (!endpoint) {
    console.error("Contact form: CONTACT_FORM_ENDPOINT is not set, so this enquiry was not delivered.");
    return fail(503, "not_configured");
  }

  try {
    const key = process.env.CONTACT_FORM_KEY;
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ ...values, country: findCountry(values.country)?.name, phone: fullPhone(values), subject: `Website enquiry from ${values.name}`, ...(key && { access_key: key }) }),
      signal: AbortSignal.timeout(12_000),
    });
    // Some form services answer 200 and put the failure in the body.
    const result = await response.json().catch(() => null);
    if (!response.ok || result?.success === false || result?.success === "false") throw new Error(`Service answered ${response.status}`);
  } catch (error) {
    console.error("Contact form: delivery failed.", error);
    return fail(502, "delivery_failed");
  }
  return Response.json({ ok: true });
}
