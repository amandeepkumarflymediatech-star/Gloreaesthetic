import type { Metadata } from 'next';
import { ServicesLandingPage } from '@/components/ServicesLandingPage';
import { getDynamicPageMetadata } from '@/lib/seo';

const PAGE_TITLE = 'Brow Mapping, Lamination & Tinting in Chestermere - Glore Aesthetic';
const PAGE_DESCRIPTION =
  'Book professional brow mapping and shaping, brow lamination, brow tinting, and the complete Brow Trio package in Chestermere at Glore Aesthetic.';

export async function generateMetadata(): Promise<Metadata> {
  return getDynamicPageMetadata('/brow-services', {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
  });
}

export default function BrowServicesPage() {
  return (
    <ServicesLandingPage
      pathname="/brow-services"
      pageTitle={PAGE_TITLE}
      pageDescription={PAGE_DESCRIPTION}
      heroTitlePrefix="Brow "
      heroTitleHighlight="Services"
      heroSubtitle="Precision brow mapping, lamination, and tinting tailored to frame your natural features"
      breadcrumbLabel="Brow Services"
      initialCategory="Brow Services"
    />
  );
}
