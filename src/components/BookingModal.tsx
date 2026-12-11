'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { BUSINESS_INFO } from '@/data/site';
import { SERVICE_CATEGORIES, SERVICES, type ServiceItem } from '@/data/services';
import { useBookingModal } from './BookingContext';

const TIME_SLOTS = [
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
];

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function BookingModal() {
  const pathname = usePathname();
  const { isOpen, preselectedServiceId, openBookingModal, closeBookingModal } = useBookingModal();

  const [step, setStep] = useState<1 | 2 | 3 | 4 | 'success'>(1);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [catFilter, setCatFilter] = useState<string>('all');
  const [showMaxNotice, setShowMaxNotice] = useState(false);

  // Step 2: Date & Time
  const now = useMemo(() => new Date(), []);
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [bookedTimes, setBookedTimes] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  useEffect(() => {
    if (!selectedDate) {
      setBookedTimes([]);
      return;
    }
    let active = true;
    setLoadingSlots(true);
    fetch(`/api/booking/availability?date=${encodeURIComponent(selectedDate)}`)
      .then((res) => res.json())
      .then((data) => {
        if (active && Array.isArray(data.bookedTimes)) {
          setBookedTimes(data.bookedTimes);
        }
      })
      .catch(() => {
        if (active) setBookedTimes([]);
      })
      .finally(() => {
        if (active) setLoadingSlots(false);
      });
    return () => {
      active = false;
    };
  }, [selectedDate]);

  // Step 3: Details
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [honeypot, setHoneypot] = useState('');

  // Submission
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [bookingRef, setBookingRef] = useState('');

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      if (preselectedServiceId) {
        setSelectedIds([preselectedServiceId]);
        setStep(1);
      }
    } else {
      document.body.style.overflow = '';
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) closeBookingModal();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, preselectedServiceId, closeBookingModal]);

  const selectedServices: ServiceItem[] = useMemo(
    () => selectedIds.map((id) => SERVICES.find((s) => s.id === id)).filter(Boolean) as ServiceItem[],
    [selectedIds]
  );

  const preselectedService = useMemo(
    () => (preselectedServiceId ? SERVICES.find((s) => s.id === preselectedServiceId) ?? null : null),
    [preselectedServiceId]
  );

  const visibleServices = useMemo(
    () => (catFilter === 'all' ? SERVICES : SERVICES.filter((s) => s.category === catFilter)),
    [catFilter]
  );

  const totalPrice = selectedServices.reduce((sum, s) => sum + s.price, 0);
  const totalDuration = selectedServices.reduce((sum, s) => sum + s.duration, 0);

  function toggleService(id: number) {
    setShowMaxNotice(false);
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 2) {
        setShowMaxNotice(true);
        return prev;
      }
      return [...prev, id];
    });
  }

  function resetBooking() {
    setStep(1);
    setSelectedIds([]);
    setCatFilter('all');
    setSelectedDate('');
    setSelectedTime('');
    setFirstName('');
    setLastName('');
    setPhone('');
    setEmail('');
    setNotes('');
    setSubmitError('');
    setBookingRef('');
  }

  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;

  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  function prevMonth() {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  }

  function nextMonth() {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  }

  const canContinue = (() => {
    if (step === 1) return selectedIds.length > 0;
    if (step === 2) return Boolean(selectedDate && selectedTime);
    if (step === 3) {
      return Boolean(
        firstName.trim() &&
          lastName.trim() &&
          phone.trim().length >= 7 &&
          /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
      );
    }
    return true;
  })();

  async function handleNext() {
    if (step === 1 && selectedIds.length > 0) setStep(2);
    else if (step === 2 && selectedDate && selectedTime) setStep(3);
    else if (step === 3 && canContinue) setStep(4);
    else if (step === 4) {
      setSubmitting(true);
      setSubmitError('');
      try {
        const res = await fetch('/api/booking/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            serviceIds: selectedIds,
            services: selectedServices.map((s) => s.name),
            date: selectedDate,
            time: selectedTime,
            firstName,
            lastName,
            phone,
            email,
            notes,
            website: honeypot,
          }),
        });
        const data = await res.json();
        if (data.success) {
          setBookingRef(data.reference || `GLR-${Date.now().toString().slice(-6)}`);
          setStep('success');
        } else {
          setSubmitError(data.error || 'Could not confirm booking. Please try again.');
        }
      } catch {
        setSubmitError('Network error. Please try again.');
      } finally {
        setSubmitting(false);
      }
    }
  }

  function handleBack() {
    if (step === 2) setStep(1);
    else if (step === 3) setStep(2);
    else if (step === 4) setStep(3);
  }

  function downloadSummary() {
    const content = [
      'GLORE AESTHETIC — APPOINTMENT CONFIRMATION',
      `Reference: ${bookingRef}`,
      `Client: ${firstName} ${lastName}`,
      `Email: ${email}`,
      `Phone: +1 ${phone}`,
      `Services: ${selectedServices.map((s) => `${s.name} (${s.priceLabel})`).join(', ')}`,
      `Date: ${selectedDate}`,
      `Time: ${selectedTime}`,
      `Total Estimated: $${totalPrice} CAD`,
      `Location: ${BUSINESS_INFO.address.full}`,
      `Phone: ${BUSINESS_INFO.phone}`,
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `glore-booking-${bookingRef || 'receipt'}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (pathname.startsWith('/admin')) {
    return null;
  }

  return (
    <>
      <button
        type="button"
        className="bm-float-btn open-booking-modal"
        aria-label="Book Appointment"
        onClick={() => openBookingModal()}
      >
        <i className="ph ph-calendar-blank" />
        <span className="bm-float-text">Book Appointment</span>
      </button>

      <div
        className={`bm-overlay${isOpen ? ' open' : ''}`}
        id="bookingModal"
        role="dialog"
        aria-modal="true"
        aria-label="Book an Appointment"
        onClick={(e) => {
          if (e.target === e.currentTarget) closeBookingModal();
        }}
      >
        <div className="bm-modal-wrap">
          <div className="bm-card">
            <div className="bm-header">
              <div className="bm-logo">
                <span className="bm-logo-glore">GLORE</span>
                <span className="bm-logo-sep" />
                <span className="bm-logo-aesthetic">AESTHETIC</span>
              </div>
              <button
                type="button"
                className="bm-close"
                id="bmClose"
                aria-label="Close booking modal"
                onClick={closeBookingModal}
              >
                <i className="ph ph-x" />
              </button>
            </div>

            {step !== 'success' && (
              <div className="bm-steps" id="bmSteps">
                {[
                  { num: 1, label: 'Service' },
                  { num: 2, label: 'Date & Time' },
                  { num: 3, label: 'Details' },
                  { num: 4, label: 'Confirm' },
                ].map((item, idx) => {
                  const isActive = step === item.num;
                  const isDone = typeof step === 'number' && step > item.num;
                  return (
                    <div key={item.num} style={{ display: 'contents' }}>
                      {idx > 0 && <div className="bm-step-line" />}
                      <div
                        className={`bm-step${isActive ? ' active' : ''}${isDone ? ' done' : ''}`}
                      >
                        <div className="bm-step-dot">
                          <span>{item.num}</span>
                        </div>
                        <div className="bm-step-label">{item.label}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="bm-body" id="bmBody">
              {step === 1 && (
                <div className="bm-step-panel active">
                  <p className="bm-step-intro">Select up to 2 services for your appointment.</p>

                  {showMaxNotice && (
                    <div className="bm-max-notice">
                      <i className="ph ph-warning" /> Maximum 2 services per appointment. Remove one
                      to add another.
                    </div>
                  )}

                  {preselectedService && selectedIds.includes(preselectedService.id) && (
                    <div className="bm-preselect-banner">
                      <i className="ph ph-check-circle" />
                      <span>
                        <strong className="bm-banner-svc-name">{preselectedService.name}</strong> has
                        been pre-selected.
                      </span>
                      <div className="bm-banner-actions">
                        <button
                          type="button"
                          className="bm-banner-btn bm-banner-btn-primary"
                          onClick={() => setStep(2)}
                        >
                          Continue with just this →
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="bm-cat-filter">
                    <select
                      className="bm-cat-select"
                      aria-label="Filter by category"
                      value={catFilter}
                      onChange={(e) => setCatFilter(e.target.value)}
                    >
                      <option value="all">All Services</option>
                      {SERVICE_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="bm-services-grid">
                    {visibleServices.map((svc) => {
                      const isSelected = selectedIds.includes(svc.id);
                      return (
                        <div
                          key={svc.id}
                          className={`bm-service-card${isSelected ? ' selected' : ''}`}
                          onClick={() => toggleService(svc.id)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              toggleService(svc.id);
                            }
                          }}
                        >
                          <h4 className="bm-svc-name">{svc.name}</h4>
                          <div className="bm-svc-meta">
                            <span className="bm-svc-price">{svc.priceLabel}</span> · {svc.duration}{' '}
                            min · {svc.category}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {selectedServices.length > 0 && (
                    <div className="bm-selection-strip">
                      Selected: {selectedServices.map((s) => s.name).join(' + ')} ({totalDuration}{' '}
                      min · ${totalPrice})
                    </div>
                  )}

                  <p className="bm-footer-note">
                    <i className="ph ph-phone" /> Questions? Call{' '}
                    <a href={BUSINESS_INFO.phoneHref}>{BUSINESS_INFO.phone}</a>
                  </p>
                </div>
              )}

              {step === 2 && (
                <div className="bm-step-panel active">
                  <div className="bm-dt-layout">
                    <div className="bm-calendar-wrap">
                      <div className="bm-cal-nav">
                        <button
                          type="button"
                          className="bm-cal-prev"
                          aria-label="Previous month"
                          onClick={prevMonth}
                        >
                          <i className="ph ph-caret-left" />
                        </button>
                        <span className="bm-cal-title">
                          {MONTHS[viewMonth]} {viewYear}
                        </span>
                        <button
                          type="button"
                          className="bm-cal-next"
                          aria-label="Next month"
                          onClick={nextMonth}
                        >
                          <i className="ph ph-caret-right" />
                        </button>
                      </div>

                      <div className="bm-cal-grid">
                        {DOW.map((d) => (
                          <div key={d} className="bm-cal-dow">
                            {d}
                          </div>
                        ))}
                        {Array.from({ length: firstDayOfMonth }).map((_, idx) => (
                          <div key={`empty-${idx}`} className="bm-cal-day empty" />
                        ))}
                        {Array.from({ length: daysInMonth }).map((_, idx) => {
                          const day = idx + 1;
                          const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(
                            2,
                            '0'
                          )}-${String(day).padStart(2, '0')}`;
                          const isPast = dateStr < todayStr;
                          const isToday = dateStr === todayStr;
                          const isSelected = dateStr === selectedDate;
                          return (
                            <button
                              key={dateStr}
                              type="button"
                              disabled={isPast}
                              className={`bm-cal-day${isPast ? ' past' : ''}${
                                isToday ? ' today' : ''
                              }${isSelected ? ' selected' : ''}`}
                              onClick={() => {
                                setSelectedDate(dateStr);
                                setSelectedTime('');
                              }}
                            >
                              {day}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="bm-slots-wrap">
                      {!selectedDate ? (
                        <div className="bm-slots-placeholder">
                          <i className="ph ph-calendar-blank" />
                          <p>Select a date to see available times</p>
                        </div>
                      ) : (
                        <>
                          <div className="bm-slots-date-label">
                            Available Times — {selectedDate}
                            {loadingSlots ? ' (Checking…)' : ''}
                          </div>
                          <div className="bm-slots-list">
                            {TIME_SLOTS.map((slot) => {
                              const isBooked = bookedTimes.includes(slot);
                              return (
                                <button
                                  key={slot}
                                  type="button"
                                  disabled={isBooked}
                                  className={`bm-slot${selectedTime === slot ? ' selected' : ''}${
                                    isBooked ? ' unavailable' : ''
                                  }`}
                                  onClick={() => !isBooked && setSelectedTime(slot)}
                                >
                                  {slot}
                                  {isBooked ? ' (Booked)' : ''}
                                </button>
                              );
                            })}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="bm-step-panel active">
                  <div className="bm-row-2">
                    <div className="bm-field">
                      <label className="bm-label" htmlFor="bmFirstName">
                        First Name <span className="bm-req">*</span>
                      </label>
                      <input
                        type="text"
                        className="bm-input"
                        id="bmFirstName"
                        placeholder="Sarah"
                        autoComplete="given-name"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                      />
                    </div>
                    <div className="bm-field">
                      <label className="bm-label" htmlFor="bmLastName">
                        Last Name <span className="bm-req">*</span>
                      </label>
                      <input
                        type="text"
                        className="bm-input"
                        id="bmLastName"
                        placeholder="Johnson"
                        autoComplete="family-name"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="bm-field">
                    <label className="bm-label" htmlFor="bmPhone">
                      Phone Number <span className="bm-req">*</span>
                    </label>
                    <div className="bm-phone-wrap">
                      <span className="bm-phone-prefix">
                        <i className="ph ph-device-mobile" /> +1
                      </span>
                      <input
                        type="tel"
                        className="bm-input bm-phone-input"
                        id="bmPhone"
                        placeholder="403-555-0123"
                        autoComplete="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="bm-field">
                    <label className="bm-label" htmlFor="bmEmail">
                      Email Address <span className="bm-req">*</span>
                    </label>
                    <div className="bm-email-wrap">
                      <i className="ph ph-envelope bm-input-icon" />
                      <input
                        type="email"
                        className="bm-input bm-has-icon"
                        id="bmEmail"
                        placeholder="sarah@email.com"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="bm-field bm-mt">
                    <label className="bm-label" htmlFor="bmNotes">
                      Comments (optional)
                    </label>
                    <textarea
                      className="bm-input bm-textarea"
                      id="bmNotes"
                      placeholder="Any special requests or notes…"
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                    />
                  </div>

                  <input
                    type="text"
                    name="website"
                    style={{ display: 'none' }}
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>
              )}

              {step === 4 && (
                <div className="bm-step-panel active">
                  <div className="bm-confirm-header">
                    <i className="ph ph-check-circle bm-confirm-icon" />
                    <p className="bm-confirm-title">Almost done! Review your appointment.</p>
                  </div>
                  <div className="bm-summary">
                    <div className="bm-summary-row">
                      <span className="bm-summary-key">Services</span>
                      <strong className="bm-summary-val">
                        {selectedServices.map((s) => `${s.name} (${s.priceLabel})`).join(', ')}
                      </strong>
                    </div>
                    <div className="bm-summary-row">
                      <span className="bm-summary-key">Date &amp; Time</span>
                      <strong className="bm-summary-val">
                        {selectedDate} at {selectedTime}
                      </strong>
                    </div>
                    <div className="bm-summary-row">
                      <span className="bm-summary-key">Estimated Duration</span>
                      <strong className="bm-summary-val">{totalDuration} minutes</strong>
                    </div>
                    <div className="bm-summary-row">
                      <span className="bm-summary-key">Estimated Total</span>
                      <strong className="bm-summary-val">${totalPrice} CAD</strong>
                    </div>
                    <div className="bm-summary-row">
                      <span className="bm-summary-key">Client</span>
                      <strong className="bm-summary-val">
                        {firstName} {lastName}
                      </strong>
                    </div>
                    <div className="bm-summary-row">
                      <span className="bm-summary-key">Contact</span>
                      <strong className="bm-summary-val">
                        +1 {phone} · {email}
                      </strong>
                    </div>
                    {notes && (
                      <div className="bm-summary-row">
                        <span className="bm-summary-key">Notes</span>
                        <strong className="bm-summary-val">{notes}</strong>
                      </div>
                    )}
                  </div>
                  {submitError && (
                    <div className="alert alert-error" style={{ marginTop: '12px' }}>
                      {submitError}
                    </div>
                  )}
                </div>
              )}

              {step === 'success' && (
                <div className="bm-step-panel active">
                  <div className="bm-success-wrap">
                    <div className="bm-success-icon">
                      <i className="ph ph-sparkle" />
                    </div>
                    <h3 className="bm-success-title">Booking Request Received!</h3>
                    <p className="bm-success-msg">
                      Thank you, {firstName}! Your appointment request (Ref:{' '}
                      <strong>{bookingRef}</strong>) for{' '}
                      <strong>{selectedServices.map((s) => s.name).join(' & ')}</strong> on{' '}
                      <strong>
                        {selectedDate} at {selectedTime}
                      </strong>{' '}
                      has been recorded.
                    </p>
                    <p className="bm-success-note">
                      We&apos;ll confirm your booking shortly.
                      <br />
                      Questions? Call <a href={BUSINESS_INFO.phoneHref}>{BUSINESS_INFO.phone}</a>
                    </p>
                    <div className="bm-success-actions">
                      <button
                        type="button"
                        className="bm-btn bm-btn-outline"
                        onClick={resetBooking}
                      >
                        <i className="ph ph-calendar-plus" /> Book Another
                      </button>
                      <button
                        type="button"
                        className="bm-btn bm-btn-ghost bm-receipt-btn"
                        onClick={downloadSummary}
                      >
                        <i className="ph ph-download-simple" /> Receipt
                      </button>
                      <button
                        type="button"
                        className="bm-btn bm-btn-primary"
                        onClick={() => {
                          resetBooking();
                          closeBookingModal();
                        }}
                      >
                        Close
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {step !== 'success' && (
              <div className="bm-footer" id="bmFooter">
                <button
                  type="button"
                  className="bm-btn bm-btn-ghost"
                  style={{ visibility: step === 1 ? 'hidden' : 'visible' }}
                  onClick={handleBack}
                >
                  <i className="ph ph-arrow-left" /> Back
                </button>
                <div className="bm-footer-status">
                  {selectedServices.length > 0 && `$${totalPrice} CAD`}
                </div>
                <button
                  type="button"
                  className="bm-btn bm-btn-primary"
                  disabled={!canContinue || submitting}
                  onClick={handleNext}
                >
                  {submitting ? (
                    'Submitting…'
                  ) : step === 4 ? (
                    <>
                      Confirm Booking <i className="ph ph-check" />
                    </>
                  ) : (
                    <>
                      Continue <i className="ph ph-arrow-right" />
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
