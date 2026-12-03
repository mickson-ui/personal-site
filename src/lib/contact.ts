/**
 * Contact form settings. Web3Forms is the default.
 * To use Formspree later, point `endpoint` at `https://formspree.io/f/…`
 * and read that form id from its own public env var instead of `PUBLIC_WEB3FORMS_KEY`.
 */
export const contactForm = {
  endpoint: 'https://api.web3forms.com/submit',
  keyField: 'access_key',
  honeypot: 'botcheck',
  redirectPath: '/contact/thanks',
} as const;

export type ContactFields = {
  name: string;
  email: string;
  message: string;
};

export type ContactField = keyof ContactFields;
export type ContactErrors = Partial<Record<ContactField, string>>;

export function contactKey(): string {
  const env = import.meta.env as { PUBLIC_WEB3FORMS_KEY?: string };
  const value = env.PUBLIC_WEB3FORMS_KEY;
  return typeof value === 'string' ? value.trim() : '';
}

export function isContactFormEnabled(key: string = contactKey()): boolean {
  return key.trim().length > 0;
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateContact(fields: ContactFields): ContactErrors {
  const errors: ContactErrors = {};
  if (fields.name.trim().length === 0) errors.name = 'Enter a name.';
  if (fields.email.trim().length === 0) errors.email = 'Enter an email address.';
  else if (!emailPattern.test(fields.email.trim())) {
    errors.email = 'Enter an email address with a name and a domain.';
  }
  if (fields.message.trim().length === 0) errors.message = 'Enter a message.';
  return errors;
}
