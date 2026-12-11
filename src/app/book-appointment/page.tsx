import type { Metadata } from 'next';
import Link from 'next/link';
import { BookAppointmentForm } from '@/components/BookAppointmentForm';
import { JsonLd } from '@/components/JsonLd';
import { BUSINESS_INFO, SITE_URL } from '@/data/site';
import { getDynamicCustomJsonLd, getDynamicPageMetadata } from '@/lib/seo';

const PAGE_TITLE = 'Book Appointment — Glore Aesthetic';
const PAGE_DESCRIPTION =
  'Book your skincare or beauty appointment at Glore Aesthetic, Chestermere AB. Easy online booking with OTP verification.';

export async function generateMetadata(): Promise<Metadata> {
  return getDynamicPageMetadata('/book-appointment', {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
  });
}

export default async function BookAppointmentPage() {
  const customJsonLd = await getDynamicCustomJsonLd('/book-appointment');
  const schema = customJsonLd || {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: BUSINESS_INFO.name,
    url: SITE_URL,
    telephone: '+14039713842',
    address: {
      '@type': 'PostalAddress',
      streetAddress: BUSINESS_INFO.address.street,
      addressLocality: BUSINESS_INFO.address.city,
      addressRegion: BUSINESS_INFO.address.region,
      postalCode: BUSINESS_INFO.address.postalCode,
      addressCountry: BUSINESS_INFO.address.country,
    },
    image: BUSINESS_INFO.defaultOgImage,
    description: PAGE_DESCRIPTION,
  };

  return (
    <>
      <JsonLd data={schema} />

      <section className="page-hero page-hero-dark">
        <div className="page-hero-bg">
          <div
            style={{
              width: '100%',
              height: '100%',
              background: 'linear-gradient(135deg,#1a1a1a,#2d2520)',
            }}
          />
        </div>
        <div className="page-hero-content">
          <div className="breadcrumb">
            <Link href="/">Home</Link>
            <i className="ph ph-caret-right" style={{ fontSize: '12px' }} />
            <span>Book Appointment</span>
          </div>
          <span className="section-label">Reserve Your Spot</span>
          <h1>
            Book an{' '}
            <em style={{ fontStyle: 'italic', color: 'var(--color-accent)' }}>Appointment</em>
          </h1>
          <p>We&apos;ll reach out to confirm your booking within 24 hours</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="booking-grid">
            <div className="reveal">
              <span className="section-label">What to Expect</span>
              <h2
                style={{
                  fontFamily: "'Cormorant Garamond',serif",
                  fontSize: 'clamp(28px, 4vw, 38px)',
                  fontWeight: 500,
                  marginBottom: '16px',
                }}
              >
                Your Journey{' '}
                <em style={{ fontStyle: 'italic', color: 'var(--color-accent)' }}>Begins Here</em>
              </h2>
              <p>
                Fill out the form and we&apos;ll contact you to confirm your appointment. We look
                forward to welcoming you to Glore Aesthetic.
              </p>
              <div className="booking-info-list">
                <div className="booking-info-item">
                  <i className="ph ph-chat-circle-text" />
                  <div>
                    <strong>Consultation Included</strong>
                    <p>
                      Every appointment starts with a personalized consultation to understand your
                      needs and goals.
                    </p>
                  </div>
                </div>
                <div className="booking-info-item">
                  <i className="ph ph-clock" />
                  <div>
                    <strong>Hours of Operation</strong>
                    <p>{BUSINESS_INFO.hoursFull}</p>
                  </div>
                </div>
                <div className="booking-info-item">
                  <i className="ph ph-map-pin" />
                  <div>
                    <strong>Our Location</strong>
                    <p>214 West Creek Mews, T1X1S1, Chestermere, AB</p>
                  </div>
                </div>
                <div className="booking-info-item">
                  <i className="ph ph-phone" />
                  <div>
                    <strong>Prefer to Call?</strong>
                    <p>
                      <a href={BUSINESS_INFO.phoneHref} style={{ color: 'var(--color-accent)' }}>
                        {BUSINESS_INFO.phone}
                      </a>
                    </p>
                  </div>
                </div>
                <div className="booking-info-item">
                  <i className="ph ph-info" />
                  <div>
                    <strong>Cancellation Policy</strong>
                    <p>
                      Please notify us at least 24 hours in advance if you need to reschedule.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="reveal reveal-delay-1">
              <BookAppointmentForm />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
