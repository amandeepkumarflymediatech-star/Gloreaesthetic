'use client';

import { useState, type FormEvent } from 'react';
import { TurnstileWidget } from '@/components/TurnstileWidget';

export function ContactForm({ turnstileSiteKey }: { turnstileSiteKey?: string }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileReset, setTurnstileReset] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);

  const effectiveSiteKey = (
    turnstileSiteKey ||
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ||
    ''
  ).trim();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus(null);

    if (effectiveSiteKey && !turnstileToken) {
      setStatus({ ok: false, text: 'Please complete the CAPTCHA verification.' });
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, message, website, turnstileToken }),
      });
      const data = await res.json();
      if (data.success) {
        setName('');
        setEmail('');
        setPhone('');
        setMessage('');
        setStatus({
          ok: true,
          text: "Thank you! Your message has been received. We'll be in touch soon.",
        });
      } else {
        setStatus({
          ok: false,
          text: (data.errors || ['Something went wrong. Please try again.']).join(' '),
        });
      }
      if (effectiveSiteKey) {
        setTurnstileReset((n) => n + 1);
      }
    } catch {
      setStatus({ ok: false, text: 'Network error. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="contact-form">
      <h3 className="form-title">Send a Message</h3>
      <form id="contactForm" onSubmit={handleSubmit} noValidate>
        <div
          aria-hidden="true"
          style={{ position: 'absolute', left: '-9999px', width: '1px', height: '1px', overflow: 'hidden' }}
        >
          <label htmlFor="website">Website</label>
          <input
            type="text"
            id="website"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="name">Full Name *</label>
            <input
              type="text"
              id="name"
              name="name"
              placeholder="Your full name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="email">Email Address *</label>
            <input
              type="email"
              id="email"
              name="email"
              placeholder="your@email.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="phone">Phone Number</label>
          <input
            type="tel"
            id="phone"
            name="phone"
            placeholder="(403) 000-0000"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="message">Message *</label>
          <textarea
            id="message"
            name="message"
            placeholder="How can we help you?"
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
        </div>

        {!status?.ok && (
          <TurnstileWidget
            siteKey={effectiveSiteKey}
            size="flexible"
            resetSignal={turnstileReset}
            onTokenChange={setTurnstileToken}
          />
        )}

        {status && (
          <div
            className={`alert ${status.ok ? 'alert-success' : 'alert-error'}`}
            style={{ marginBottom: '12px' }}
          >
            <i className={`ph ${status.ok ? 'ph-check-circle' : 'ph-warning'}`} /> {status.text}
          </div>
        )}

        {!status?.ok && (
          <button
            type="submit"
            disabled={submitting}
            className="btn btn-dark"
            style={{ width: '100%', justifyContent: 'center' }}
          >
            {submitting ? (
              <>
                <i className="ph ph-circle-notch ph-spin" /> Sending…
              </>
            ) : (
              <>
                <i className="ph ph-paper-plane-tilt" /> Send Message
              </>
            )}
          </button>
        )}
      </form>
    </div>
  );
}
