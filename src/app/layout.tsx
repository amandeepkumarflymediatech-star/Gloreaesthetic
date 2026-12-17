import type { Metadata } from 'next';
import { unstable_noStore as noStore } from 'next/cache';
import Script from 'next/script';
import { BookingProvider } from '@/components/BookingContext';
import { BookingModal } from '@/components/BookingModal';
import { ChristmasEffects } from '@/components/ChristmasEffects';
import { GlobalFooterScripts, GlobalHeadScripts } from '@/components/GlobalScripts';
import { ScrollRevealInit } from '@/components/ScrollRevealInit';
import { Footer, Header, TopBar } from '@/components/SiteChrome';
import { UrlGuard } from '@/components/UrlGuard';
import { BUSINESS_INFO, SITE_URL } from '@/data/site';
import { getSiteGlobalScripts } from '@/lib/db';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Best Beauty Salon in Chestermere - Glore Aesthetic',
    template: '%s',
  },
  description:
    'Glore Aesthetic is one of the best beauty salons in Chestermere, offering waxing, skin treatments, brow services, and beauty care at affordable prices.',
  icons: {
    icon: [
      { url: '/assets/images/favicon.svg', type: 'image/svg+xml' },
      { url: '/assets/images/logo.png', type: 'image/png' },
    ],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  noStore();
  let globalScripts = { headerScripts: '', footerScripts: '' };
  try {
    globalScripts = await getSiteGlobalScripts();
  } catch {
    globalScripts = { headerScripts: '', footerScripts: '' };
  }

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <GlobalHeadScripts html={globalScripts.headerScripts} />
      </head>
      <body>
        <UrlGuard />
        <ChristmasEffects />
        <BookingProvider>
          <TopBar />
          <Header />
          <ScrollRevealInit />
          {children}
          <Footer />
          <BookingModal />
        </BookingProvider>

        <Script src="https://unpkg.com/@phosphor-icons/web" strategy="afterInteractive" />
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${BUSINESS_INFO.gaId}`}
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${BUSINESS_INFO.gaId}');
          `}
        </Script>
        <GlobalFooterScripts html={globalScripts.footerScripts} />
      </body>
    </html>
  );
}
