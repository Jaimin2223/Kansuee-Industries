import { defaultCountry, findCountry } from "@/data/countries";

// Rules for the contact form, used by the form itself and again by the API.
/** country is the ISO code of the calling code chosen beside the phone number. */
export type ContactValues = { name: string; company: string; email: string; country: string; phone: string; message: string };
export type ContactField = keyof ContactValues;
export type ContactErrors = Partial<Record<ContactField, string>>;

export const contactFields: ContactField[] = ["name", "company", "email", "country", "phone", "message"];
export const emptyContact: ContactValues = { name: "", company: "", email: "", country: defaultCountry, phone: "", message: "" };
export const contactLimits: Record<ContactField, number> = { name: 100, company: 150, email: 150, country: 2, phone: 25, message: 3000 };

const labels: Record<ContactField, string> = { name: "Full Name", company: "Company Name", email: "Email Address", country: "Country Code", phone: "Phone Number", message: "Message" };
const required: ContactField[] = ["name", "email", "country", "phone", "message"];

// Letters, digits and common symbols, no double dots, and a domain with a real ending.
const EMAIL = /^[A-Za-z0-9_%+'-]+(\.[A-Za-z0-9_%+'-]+)*@([A-Za-z0-9]([A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z]{2,}$/;

// The number's own digits. A calling code or a leading 0 typed along with it is dropped.
function nationalDigits(value: string, dial: string) {
  const digits = value.replace(/\D/g, "");
  if (value.trim().startsWith("+") && digits.startsWith(dial)) return digits.slice(dial.length);
  return dial === "39" ? digits : digits.replace(/^0/, ""); // Italian numbers keep their 0.
}

function checkPhone(value: string, iso: string) {
  const country = findCountry(iso);
  if (!country) return "Choose a country code first.";
  const digits = nationalDigits(value, country.dial);
  const fits = /^\+?[\d\s().-]+$/.test(value) && digits.length >= country.min && digits.length <= country.max && !/^(\d)\1+$/.test(digits);
  if (fits && (iso !== "IN" || /^[2-9]/.test(digits))) return;
  const length = country.min === country.max ? ` with ${country.min} digits` : "";
  return `Enter a valid phone number for ${country.name}${length}.`;
}

/** The whole number, such as "+91 9876543210". */
export function fullPhone({ country, phone }: ContactValues) {
  const dial = findCountry(country)?.dial ?? "";
  return `+${dial} ${nationalDigits(phone, dial)}`;
}

/** The message for one field, or undefined when it is fine. */
export function checkContactField(field: ContactField, raw: string, country = defaultCountry): string | undefined {
  const value = raw.trim();
  if (!value) return required.includes(field) ? `${labels[field]} is required.` : undefined;
  if (value.length > contactLimits[field]) return `${labels[field]} must be ${contactLimits[field]} characters or fewer.`;
  if (field === "name" && !/\p{L}/u.test(value)) return "Enter a valid name.";
  if (field === "email" && !EMAIL.test(value)) return "Enter a valid email address, like name@example.com.";
  if (field === "country" && !findCountry(value)) return "Choose a country code.";
  if (field === "phone") return checkPhone(value, country);
}

export function checkContact(values: ContactValues): ContactErrors {
  const errors: ContactErrors = {};
  for (const field of contactFields) {
    const error = checkContactField(field, values[field], values.country);
    if (error) errors[field] = error;
  }
  return errors;
}

export const trimContact = (values: ContactValues) =>
  Object.fromEntries(contactFields.map((field) => [field, values[field].trim()])) as ContactValues;
