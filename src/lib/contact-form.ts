// Rules for the contact form, used by the form itself and again by the API.
export type ContactValues = { name: string; company: string; email: string; phone: string; message: string };
export type ContactField = keyof ContactValues;
export type ContactErrors = Partial<Record<ContactField, string>>;

export const contactFields: ContactField[] = ["name", "company", "email", "phone", "message"];
export const emptyContact: ContactValues = { name: "", company: "", email: "", phone: "", message: "" };
export const contactLimits: Record<ContactField, number> = { name: 100, company: 150, email: 150, phone: 25, message: 3000 };

const labels: Record<ContactField, string> = { name: "Full Name", company: "Company Name", email: "Email Address", phone: "Phone Number", message: "Message" };
const required: ContactField[] = ["name", "email", "phone", "message"];

// Letters, digits and common symbols, no double dots, and a domain with a real ending.
const EMAIL = /^[A-Za-z0-9_%+'-]+(\.[A-Za-z0-9_%+'-]+)*@([A-Za-z0-9]([A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z]{2,}$/;

// 10-digit Indian mobiles, or 10 to 15 digits with a leading 0 or a country code.
function validPhone(value: string) {
  if (!/^\+?[\d\s().-]+$/.test(value)) return false;
  const digits = value.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 15 || /^(\d)\1+$/.test(digits)) return false;
  return digits.length > 10 || value.startsWith("+") || /^[6-9]/.test(digits);
}

/** The message for one field, or undefined when it is fine. */
export function checkContactField(field: ContactField, raw: string): string | undefined {
  const value = raw.trim();
  if (!value) return required.includes(field) ? `${labels[field]} is required.` : undefined;
  if (value.length > contactLimits[field]) return `${labels[field]} must be ${contactLimits[field]} characters or fewer.`;
  if (field === "name" && !/\p{L}/u.test(value)) return "Enter a valid name.";
  if (field === "email" && !EMAIL.test(value)) return "Enter a valid email address, like name@example.com.";
  if (field === "phone" && !validPhone(value)) return "Enter a valid phone number with 10 to 15 digits.";
}

export function checkContact(values: ContactValues): ContactErrors {
  const errors: ContactErrors = {};
  for (const field of contactFields) {
    const error = checkContactField(field, values[field]);
    if (error) errors[field] = error;
  }
  return errors;
}

export const trimContact = (values: ContactValues) =>
  Object.fromEntries(contactFields.map((field) => [field, values[field].trim()])) as ContactValues;
