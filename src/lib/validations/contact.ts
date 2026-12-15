export interface ContactFormPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
  website?: string;
}

export type ContactFieldErrors = Partial<
  Record<"name" | "email" | "subject" | "message", string>
>;

export interface ContactValidationResult {
  valid: boolean;
  isSpam: boolean;
  data: ContactFormPayload;
  errors: ContactFieldErrors;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizeString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function validateContactPayload(
  raw: unknown
): ContactValidationResult {
  const input =
    raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};

  const name = normalizeString(input.name);
  const email = normalizeString(input.email);
  const subject = normalizeString(input.subject);
  const message = normalizeString(input.message);
  const website = normalizeString(input.website);

  const isSpam = website.length > 0;
  const errors: ContactFieldErrors = {};

  if (name.length < 2) {
    errors.name = "Please enter your name (at least 2 characters).";
  } else if (name.length > 100) {
    errors.name = "Name must be 100 characters or fewer.";
  }

  if (!email) {
    errors.email = "Please enter your email address.";
  } else if (email.length > 254 || !EMAIL_REGEX.test(email)) {
    errors.email = "Please enter a valid email address.";
  }

  if (subject.length < 3) {
    errors.subject = "Please enter a subject (at least 3 characters).";
  } else if (subject.length > 150) {
    errors.subject = "Subject must be 150 characters or fewer.";
  }

  if (message.length < 10) {
    errors.message = "Please enter a message (at least 10 characters).";
  } else if (message.length > 3000) {
    errors.message = "Message must be 3000 characters or fewer.";
  }

  return {
    valid: !isSpam && Object.keys(errors).length === 0,
    isSpam,
    data: { name, email, subject, message, website },
    errors,
  };
}
