import type { Metadata } from 'next';

export const SITE_URL = 'https://gloreaesthetic.ca';

export const BUSINESS_INFO = {
  name: 'Glore Aesthetic',
  alternateName: 'Glore Aesthetic Chestermere',
  tagline: 'Confidence, Beauty & You',
  footerTagline:
    'Glore Aesthetic blends mindful wellness and trusted skin expertise to create a space for renewal, confidence, and care.',
  address: {
    short: '214 West Creek Mews, Chestermere AB',
    street: '214 West Creek Mews',
    postalCode: 'T1X1S1',
    postalCodeFormatted: 'T1X 1S1',
    city: 'Chestermere',
    region: 'AB',
    country: 'CA',
    full: '214 West Creek Mews, T1X1S1, Chestermere, AB, Canada',
  },
  phone: '(403) 971-3842',
  phoneHref: 'tel:+14039713842',
  phoneSchema: '+1-403-971-3842',
  email: 'gloreaesthetic@gmail.com',
  emailHref: 'mailto:gloreaesthetic@gmail.com',
  hours: '09:00 AM – 7:00 PM',
  hoursFull: 'Monday – Sunday, 9:00 AM – 7:00 PM',
  instagram: 'https://www.instagram.com/gloreaesthetic',
  instagramHandle: '@gloreaesthetic',
  facebook: 'https://www.facebook.com/gloreaesthetic333',
  facebookHandle: 'gloreaesthetic333',
  mapEmbedUrl:
    'https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d955.648809614737!2d-113.83247293564592!3d51.031098132396615!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x53717d4907e4e4af%3A0xba049d9df765885f!2sGlore%20aesthetic!5e1!3m2!1sen!2sin!4v1789105097538!5m2!1sen!2sin',
  gaId: 'G-8EPC4FTGNH',
  defaultOgImage: `${SITE_URL}/assets/images/hero/hero-main.jpg`,
  logoUrl: `${SITE_URL}/assets/images/logo.png`,
};

export const MAIN_NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about-us' },
  { label: 'Services', href: '/skin-treatments' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Blog', href: '/blog' },
  { label: 'Contact', href: '/contact-us' },
];

export const FOOTER_QUICK_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about-us' },
  { label: 'Services', href: '/skin-treatments' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Contact', href: '/contact-us' },
];

export function buildPageMetadata({
  title,
  description,
  pathname,
  ogTitle,
  ogDescription,
  ogImage,
  type = 'website',
}: {
  title: string;
  description: string;
  pathname: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  type?: 'website' | 'article';
}): Metadata {
  const canonicalUrl = `${SITE_URL}${pathname === '/' ? '/' : pathname}`;
  const image = ogImage || BUSINESS_INFO.defaultOgImage;

  return {
    title,
    description,
    robots: { index: true, follow: true },
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type,
      siteName: BUSINESS_INFO.name,
      title: ogTitle || title,
      description: ogDescription || description,
      url: canonicalUrl,
      images: [{ url: image }],
    },
    twitter: {
      card: 'summary_large_image',
      title: ogTitle || title,
      description: ogDescription || description,
      images: [image],
    },
  };
}

export function getBeautySalonGraphSchema(pageName: string, pageDescription: string, pageUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BeautySalon',
        '@id': `${SITE_URL}/#beautysalon`,
        name: BUSINESS_INFO.name,
        alternateName: BUSINESS_INFO.alternateName,
        url: `${SITE_URL}/`,
        logo: {
          '@type': 'ImageObject',
          '@id': `${SITE_URL}/#logo`,
          url: BUSINESS_INFO.logoUrl,
          contentUrl: BUSINESS_INFO.defaultOgImage,
          caption: BUSINESS_INFO.name,
        },
        image: BUSINESS_INFO.defaultOgImage,
        description:
          'Glore Aesthetic is a beauty salon in Chestermere, Alberta, offering personalized facials, advanced skin treatments, waxing, brow shaping, brow tinting and brow lamination services.',
        telephone: BUSINESS_INFO.phoneSchema,
        email: BUSINESS_INFO.email,
        priceRange: '$$',
        currenciesAccepted: 'CAD',
        paymentAccepted: 'Cash, Credit Card, Debit Card',
        address: {
          '@type': 'PostalAddress',
          streetAddress: BUSINESS_INFO.address.street,
          addressLocality: BUSINESS_INFO.address.city,
          addressRegion: BUSINESS_INFO.address.region,
          postalCode: BUSINESS_INFO.address.postalCodeFormatted,
          addressCountry: BUSINESS_INFO.address.country,
        },
        areaServed: [
          { '@type': 'City', name: 'Chestermere' },
          { '@type': 'City', name: 'Calgary' },
          { '@type': 'AdministrativeArea', name: 'Alberta' },
        ],
        knowsAbout: [
          'Skin treatments',
          'Facials',
          'Dermaplaning',
          'Waxing',
          'Eyebrow shaping',
          'Brow tinting',
          'Brow lamination',
          'Beauty and skincare',
        ],
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: 'Glore Aesthetic Services',
          itemListElement: [
            {
              '@type': 'OfferCatalog',
              name: 'Skin Treatments',
              url: `${SITE_URL}/skin-treatments`,
              itemListElement: [
                { '@type': 'Offer', price: '90.00', priceCurrency: 'CAD', itemOffered: { '@type': 'Service', name: 'Oxygen Facial', url: `${SITE_URL}/service/oxygen-facial`, provider: { '@id': `${SITE_URL}/#beautysalon` } } },
                { '@type': 'Offer', price: '90.00', priceCurrency: 'CAD', itemOffered: { '@type': 'Service', name: 'Hydrating Glow Facial', url: `${SITE_URL}/service/hydrating-glow-facial`, provider: { '@id': `${SITE_URL}/#beautysalon` } } },
                { '@type': 'Offer', price: '90.00', priceCurrency: 'CAD', itemOffered: { '@type': 'Service', name: 'Age Defying Facial', url: `${SITE_URL}/service/age-defying-facial`, provider: { '@id': `${SITE_URL}/#beautysalon` } } },
                { '@type': 'Offer', price: '65.00', priceCurrency: 'CAD', itemOffered: { '@type': 'Service', name: 'Radiance Reset Facial', url: `${SITE_URL}/service/radiance-reset-facial`, provider: { '@id': `${SITE_URL}/#beautysalon` } } },
                { '@type': 'Offer', price: '70.00', priceCurrency: 'CAD', itemOffered: { '@type': 'Service', name: 'Pregnancy Glow Facial', url: `${SITE_URL}/service/pregnancy-glow-facial`, provider: { '@id': `${SITE_URL}/#beautysalon` } } },
                { '@type': 'Offer', price: '90.00', priceCurrency: 'CAD', itemOffered: { '@type': 'Service', name: 'Dermaplaning Facial', url: `${SITE_URL}/service/dermaplaning-facial`, provider: { '@id': `${SITE_URL}/#beautysalon` } } },
                { '@type': 'Offer', price: '30.00', priceCurrency: 'CAD', itemOffered: { '@type': 'Service', name: 'Classic Dermaplaning', url: `${SITE_URL}/service/classic-dermaplaning`, provider: { '@id': `${SITE_URL}/#beautysalon` } } },
                { '@type': 'Offer', price: '95.00', priceCurrency: 'CAD', itemOffered: { '@type': 'Service', name: 'Back Facial', url: `${SITE_URL}/service/back-facial`, provider: { '@id': `${SITE_URL}/#beautysalon` } } },
              ],
            },
            {
              '@type': 'OfferCatalog',
              name: 'Waxing Services',
              url: `${SITE_URL}/waxing-services`,
            },
            {
              '@type': 'OfferCatalog',
              name: 'Brow Services',
              url: `${SITE_URL}/brow-services`,
              itemListElement: [
                { '@type': 'Offer', price: '25.00', priceCurrency: 'CAD', itemOffered: { '@type': 'Service', name: 'Brow Mapping and Shaping', url: `${SITE_URL}/service/brow-mapping-shaping`, provider: { '@id': `${SITE_URL}/#beautysalon` } } },
                { '@type': 'Offer', price: '45.00', priceCurrency: 'CAD', itemOffered: { '@type': 'Service', name: 'Brow Lamination', url: `${SITE_URL}/service/brow-lamination`, provider: { '@id': `${SITE_URL}/#beautysalon` } } },
                { '@type': 'Offer', price: '25.00', priceCurrency: 'CAD', itemOffered: { '@type': 'Service', name: 'Brow Tinting', url: `${SITE_URL}/service/brow-tinting`, provider: { '@id': `${SITE_URL}/#beautysalon` } } },
                { '@type': 'Offer', price: '90.00', priceCurrency: 'CAD', itemOffered: { '@type': 'Service', name: 'Brow Trio', url: `${SITE_URL}/service/brow-trio`, provider: { '@id': `${SITE_URL}/#beautysalon` } } },
              ],
            },
          ],
        },
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: BUSINESS_INFO.name,
        description: 'Beauty salon and skincare services in Chestermere, Alberta.',
        publisher: { '@id': `${SITE_URL}/#beautysalon` },
        inLanguage: 'en-CA',
      },
      {
        '@type': 'WebPage',
        '@id': `${pageUrl}#webpage`,
        url: pageUrl,
        name: pageName,
        description: pageDescription,
        isPartOf: { '@id': `${SITE_URL}/#website` },
        about: { '@id': `${SITE_URL}/#beautysalon` },
        primaryImageOfPage: {
          '@type': 'ImageObject',
          url: BUSINESS_INFO.defaultOgImage,
        },
        inLanguage: 'en-CA',
      },
    ],
  };
}
