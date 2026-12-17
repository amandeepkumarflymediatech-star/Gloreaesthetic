'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { BUSINESS_INFO, FOOTER_QUICK_LINKS, MAIN_NAV_LINKS } from '@/data/site';
import { useBookingModal } from './BookingContext';
import { ChristmasTreeBadge, PineCornerSwag } from './ChristmasDecor';

export function TopBar() {
  const pathname = usePathname();
  if (pathname.startsWith('/admin')) return null;

  return (
    <>
      <div className="xmas-holiday-bar">
        <div className="xmas-lights" aria-hidden="true">
          {Array.from({ length: 24 }).map((_, i) => (
            <span key={i} />
          ))}
        </div>
        <div className="xmas-holiday-bar-inner">
          <ChristmasTreeBadge size={18} />
          <span>Holiday Glow Season — Gift Yourself Radiant Skin &amp; Brows</span>
          <Link href="/book-appointment" className="xmas-holiday-link">
            Book Holiday Visit
          </Link>
          <ChristmasTreeBadge size={18} />
        </div>
      </div>
      <div className="topbar">
        <div className="topbar-inner">
          <div className="topbar-left">
            <i className="ph ph-map-pin" />
            <span>{BUSINESS_INFO.address.short}</span>
          </div>
          <div className="topbar-center">
            <em>Season&apos;s Greetings · {BUSINESS_INFO.tagline}</em>
          </div>
          <div className="topbar-right">
            <a href={BUSINESS_INFO.phoneHref} className="topbar-phone">
              <i className="ph ph-phone" />
              <span>{BUSINESS_INFO.phone}</span>
            </a>
            <div className="topbar-socials">
              <a
                href={BUSINESS_INFO.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
              >
                <i className="ph ph-instagram-logo" />
              </a>
              <a
                href={BUSINESS_INFO.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
              >
                <i className="ph ph-facebook-logo" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (drawerOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [drawerOpen]);

  const isNavActive = (href: string) => {
    if (href === '/') return pathname === '/';
    if (href === '/skin-treatments') {
      return (
        pathname.startsWith('/skin-treatments') ||
        pathname.startsWith('/brow-services') ||
        pathname.startsWith('/waxing-services') ||
        pathname.startsWith('/service')
      );
    }
    return pathname.startsWith(href);
  };

  if (pathname.startsWith('/admin')) return null;

  return (
    <>
      <header className={`site-header${scrolled ? ' scrolled' : ''}`} id="site-header">
        <div className="header-inner">
          <Link href="/" className="logo" aria-label="Glore Aesthetic Home">
            <img src="/assets/images/logo.png" alt="Glore Aesthetic" className="logo-img" />
            <span className="logo-text-wrap">
              <span className="logo-glore">GLORE</span>
              <span className="logo-divider" />
              <span className="logo-aesthetic">AESTHETIC</span>
            </span>
          </Link>

          <nav className="main-nav" aria-label="Main navigation">
            <ul>
              {MAIN_NAV_LINKS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={isNavActive(item.href) ? 'active' : undefined}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <Link href="/book-appointment" className="btn btn-dark btn-book">
            <i className="ph ph-snowflake" aria-hidden="true" /> Book Appointment
          </Link>

          <button
            className={`hamburger${drawerOpen ? ' active' : ''}`}
            id="hamburger"
            aria-label="Open menu"
            aria-expanded={drawerOpen}
            onClick={() => setDrawerOpen((prev) => !prev)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>

        <div className="xmas-header-garland" aria-hidden="true">
          <PineCornerSwag />
          <PineCornerSwag flip />
          <div className="xmas-garland-wire" />
          <div className="xmas-garland-bulbs">
            {Array.from({ length: 28 }).map((_, i) => (
              <span key={i} className="xmas-bulb" />
            ))}
          </div>
        </div>
      </header>

      <div
        className={`mobile-drawer${drawerOpen ? ' open' : ''}`}
        id="mobile-drawer"
        aria-hidden={!drawerOpen}
      >
        <button
          className="drawer-close"
          id="drawer-close"
          aria-label="Close menu"
          onClick={() => setDrawerOpen(false)}
        >
          <i className="ph ph-x" />
        </button>
        <nav className="drawer-nav">
          <ul>
            {MAIN_NAV_LINKS.map((item) => (
              <li key={item.href}>
                <Link href={item.href} onClick={() => setDrawerOpen(false)}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href="/book-appointment"
            className="btn btn-dark"
            onClick={() => setDrawerOpen(false)}
          >
            Book Appointment
          </Link>
        </nav>
      </div>

      <div
        className={`drawer-overlay${drawerOpen ? ' open' : ''}`}
        id="drawer-overlay"
        onClick={() => setDrawerOpen(false)}
      />
    </>
  );
}

export function Footer() {
  const pathname = usePathname();
  const { openBookingModal } = useBookingModal();
  if (pathname.startsWith('/admin')) return null;

  return (
    <footer className="site-footer">
      <div className="footer-top">
        <div className="container footer-grid">
          <div className="footer-col footer-brand">
            <div className="footer-logo-row">
              <div className="footer-logo">
                <span className="logo-glore">GLORE</span>
                <span className="logo-divider" />
                <span className="logo-aesthetic">AESTHETIC</span>
              </div>
              <ChristmasTreeBadge size={28} />
            </div>
            <p className="footer-tagline">{BUSINESS_INFO.footerTagline}</p>
            <div className="footer-socials">
              <a
                href={BUSINESS_INFO.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
              >
                <i className="ph ph-instagram-logo" />
              </a>
              <a
                href={BUSINESS_INFO.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
              >
                <i className="ph ph-facebook-logo" />
              </a>
            </div>
          </div>

          <div className="footer-col">
            <h4 className="footer-heading">Quick Links</h4>
            <ul className="footer-links">
              {FOOTER_QUICK_LINKS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h4 className="footer-heading">Services</h4>
            <ul className="footer-links">
              <li>
                <Link href="/skin-treatments">Skin Treatments</Link>
              </li>
              <li>
                <a
                  href="/book-appointment"
                  className="open-booking-modal"
                  onClick={(e) => {
                    e.preventDefault();
                    openBookingModal();
                  }}
                >
                  Book Appointment
                </a>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h4 className="footer-heading">Contact Us</h4>
            <ul className="footer-contact-list">
              <li>
                <i className="ph ph-map-pin" />
                <span>
                  214 West Creek Mews, T1X1S1,
                  <br />
                  Chestermere, AB
                </span>
              </li>
              <li>
                <i className="ph ph-phone" />
                <a href={BUSINESS_INFO.phoneHref}>{BUSINESS_INFO.phone}</a>
              </li>
              <li>
                <i className="ph ph-envelope" />
                <a href={BUSINESS_INFO.emailHref}>{BUSINESS_INFO.email}</a>
              </li>
              <li>
                <i className="ph ph-clock" />
                <span>{BUSINESS_INFO.hours}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <span>&copy; 2026 Glore Aesthetic. All Rights Reserved.</span>
          <p
            style={{
              margin: 0,
              padding: '12px 0',
              textAlign: 'center',
              fontSize: '14px',
              lineHeight: 1.6,
              color: '#cccccc',
              fontFamily: 'Arial, sans-serif',
            }}
          >
            Website Designed &amp; Developed by{' '}
            <a
              href="https://flymediatech.com/"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                color: '#ffffff',
                textDecoration: 'none',
                fontWeight: 600,
              }}
            >
              Flymedia Technology
            </a>
          </p>
          <div className="footer-legal">
            <Link href="/privacy-policy">Privacy Policy</Link>
            <Link href="/terms-conditions">Terms &amp; Conditions</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
