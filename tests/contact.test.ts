import { describe, expect, it } from 'vitest';
import { contactForm, isContactFormEnabled, validateContact } from '../src/lib/contact';

describe('contact form config', () => {
  it('points at Web3Forms and names the honeypot botcheck', () => {
    expect(contactForm.endpoint).toBe('https://api.web3forms.com/submit');
    expect(contactForm.keyField).toBe('access_key');
    expect(contactForm.honeypot).toBe('botcheck');
    expect(contactForm.redirectPath).toBe('/contact/thanks');
  });

  it('stays off until a key is present', () => {
    expect(isContactFormEnabled('')).toBe(false);
    expect(isContactFormEnabled('   ')).toBe(false);
    expect(isContactFormEnabled('test-key')).toBe(true);
  });
});

describe('contact validation', () => {
  it('asks for a name, an email, and a message', () => {
    expect(validateContact({ name: ' ', email: '', message: '' })).toEqual({
      name: 'Enter a name.',
      email: 'Enter an email address.',
      message: 'Enter a message.',
    });
  });

  it('rejects an email with no domain', () => {
    expect(validateContact({ name: 'Ada', email: 'ada@', message: 'Hello' }).email).toBe(
      'Enter an email address with a name and a domain.',
    );
  });

  it('accepts a complete note', () => {
    expect(validateContact({ name: 'Ada', email: 'ada@example.com', message: 'Hello' })).toEqual(
      {},
    );
  });
});
