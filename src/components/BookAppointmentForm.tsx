'use client';

import { useState, type FormEvent } from 'react';
import { SERVICE_CATEGORIES, SERVICES } from '@/data/services';

const TIME_OPTIONS = [
  '9:00 AM',
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '1:00 PM',
  '2:00 PM',
  '3:00 PM',
  '4:00 PM',
  '5:00 PM',
  '6:00 PM',
  '7:00 PM',
];

export function BookAppointmentForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [service, setService] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [notes, setNotes] = useState('');
  const [website, setWebsite] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);

  const todayMin = new Date().toISOString().split('T')[0];

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);

    try {
      const res = await fetch('/api/appointment-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, service, date, time, notes, website }),
      });
      const data = await res.json();
      if (data.success) {
        setName('');
        setEmail('');
        setPhone('');
        setService('');
        setDate('');
        setTime('');
        setNotes('');
        setStatus({
          ok: true,
          text: "Your appointment request has been submitted! We'll reach out within 24 hours to confirm.",
        });
      } else {
        setStatus({
          ok: false,
          text: (data.errors || ['Please fill out all required fields.']).join(' '),
        });
      }
    } catch {
      setStatus({ ok: false, text: 'Network error. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="booking-form">
      <h3 className="form-title">Request an Appointment</h3>
      <form onSubmit={handleSubmit} noValidate>
        <div
          aria-hidden="true"
          style={{ position: 'absolute', left: '-9999px', width: '1px', height: '1px', overflow: 'hidden' }}
        >
          <label htmlFor="bookingWebsite">Website</label>
          <input
            type="text"
            id="bookingWebsite"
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
          <label htmlFor="service">Select Service *</label>
          <select
            id="service"
            name="service"
            required
            value={service}
            onChange={(e) => setService(e.target.value)}
          >
            <option value="">— Choose a service —</option>
            {SERVICE_CATEGORIES.map((category) => (
              <optgroup key={category} label={category}>
                {SERVICES.filter((s) => s.category === category).map((s) => (
                  <option key={s.slug} value={s.name}>
                    {s.name} — {s.priceLabel}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="date">Preferred Date *</label>
            <input
              type="date"
              id="date"
              name="date"
              min={todayMin}
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="time">Preferred Time *</label>
            <select
              id="time"
              name="time"
              required
              value={time}
              onChange={(e) => setTime(e.target.value)}
            >
              <option value="">— Choose a time —</option>
              {TIME_OPTIONS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="notes">Additional Notes</label>
          <textarea
            id="notes"
            name="notes"
            placeholder="Any skin concerns, allergies, or special requests..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        {status && (
          <div
            className={`alert ${status.ok ? 'alert-success' : 'alert-error'}`}
            style={{ marginBottom: '12px' }}
          >
            <i className={`ph ${status.ok ? 'ph-check-circle' : 'ph-warning'}`} /> {status.text}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="btn btn-dark"
          style={{ width: '100%', justifyContent: 'center' }}
        >
          <i className="ph ph-calendar-plus" />{' '}
          {submitting ? 'Submitting…' : 'Request Appointment'}
        </button>

        <p
          style={{
            fontSize: '12px',
            color: 'var(--color-text-secondary)',
            marginTop: '12px',
            textAlign: 'center',
          }}
        >
          We&apos;ll contact you within 24 hours to confirm your booking.
        </p>
      </form>
    </div>
  );
}
