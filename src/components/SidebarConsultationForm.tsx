'use client';

import { useState, type FormEvent } from 'react';
import { TurnstileWidget } from '@/components/TurnstileWidget';

export function SidebarConsultationForm({
  turnstileSiteKey,
}: {
  turnstileSiteKey?: string;
}) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [service, setService] = useState('General Consultation');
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
        body: JSON.stringify({
          name,
          phone,
          email,
          message: `[Blog Consultation Request — ${service}] ${message}`.trim(),
          website,
          turnstileToken,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setName('');
        setPhone('');
        setEmail('');
        setMessage('');
        setStatus({
          ok: true,
          text: 'Thank you! Our specialists will contact you soon.',
        });
      } else {
        setStatus({
          ok: false,
          text: (data.errors || ['Please check required fields.']).join(' '),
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
    <div className="sidebar-widget-card sidebar-form-widget" id="sidebar-consultation">
      <div className="widget-header">
        <span className="widget-subtitle">Consultation Request</span>
        <h3 className="widget-title">Book a Free Consultation</h3>
        <p className="widget-desc">
          Speak with our certified aesthetic specialists to plan your personalized treatment.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="sidebar-lead-form">
        <input
          type="text"
          name="website"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          style={{ display: 'none' }}
          tabIndex={-1}
          autoComplete="off"
        />

        <div className="sidebar-form-group">
          <label htmlFor="sb-name">Your Full Name *</label>
          <input
            type="text"
            id="sb-name"
            name="name"
            required
            placeholder="Jane Doe"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className="sidebar-form-group">
          <label htmlFor="sb-phone">Phone Number *</label>
          <input
            type="tel"
            id="sb-phone"
            name="phone"
            required
            placeholder="(403) 000-0000"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>

        <div className="sidebar-form-group">
          <label htmlFor="sb-email">Email Address *</label>
          <input
            type="email"
            id="sb-email"
            name="email"
            required
            placeholder="jane@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="sidebar-form-group">
          <label htmlFor="sb-service">Treatment of Interest</label>
          <select
            id="sb-service"
            name="service"
            value={service}
            onChange={(e) => setService(e.target.value)}
          >
            <option value="General Consultation">Select a Service...</option>
            <option value="Laser Hair Removal">Laser Hair Removal</option>
            <option value="HydraFacial / Medical Facial">HydraFacial &amp; Medical Facials</option>
            <option value="Microneedling / Skin Tightening">Microneedling &amp; Skin Tightening</option>
            <option value="Chemical Peels">Chemical Peels &amp; Acne Treatment</option>
            <option value="Brow & Lash Styling">Brow &amp; Lash Styling</option>
            <option value="Body Waxing">Body Waxing</option>
          </select>
        </div>

        <div className="sidebar-form-group">
          <label htmlFor="sb-message">Notes or Skin Concern</label>
          <textarea
            id="sb-message"
            name="message"
            rows={3}
            placeholder="Briefly describe your goals or preferred time..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
        </div>

        <TurnstileWidget
          siteKey={effectiveSiteKey}
          size="flexible"
          resetSignal={turnstileReset}
          onTokenChange={setTurnstileToken}
        />

        {status && (
          <div
            className={`alert ${status.ok ? 'alert-success' : 'alert-error'}`}
            style={{ marginBottom: '10px', fontSize: '13px' }}
          >
            {status.text}
          </div>
        )}

        <button type="submit" disabled={submitting} className="sidebar-btn-submit">
          <span>{submitting ? 'Sending…' : 'Request Consultation'}</span>
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="5" y1="12" x2="19" y2="12" />
            <polyline points="12 5 19 12 12 19" />
          </svg>
        </button>
        <p className="sidebar-privacy-note">Confidential. No spam guarantee.</p>
      </form>
    </div>
  );
}
