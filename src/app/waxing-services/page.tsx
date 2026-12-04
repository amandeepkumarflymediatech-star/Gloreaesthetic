import type { Metadata } from 'next';
import { ServicesLandingPage } from '@/components/ServicesLandingPage';
import { getDynamicPageMetadata } from '@/lib/seo';

const PAGE_TITLE = 'Professional Waxing Services in Chestermere - Glore Aesthetic';
const PAGE_DESCRIPTION =
  'Gentle, hygienic waxing services in Chestermere including full face wax, Brazilian wax, full legs, and underarm hair removal at Glore Aesthetic.';

export async function generateMetadata(): Promise<Metadata> {
  return getDynamicPageMetadata('/waxing-services', {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
  });
}

export default function WaxingServicesPage() {
  return (
    <ServicesLandingPage
      pathname="/waxing-services"
      pageTitle={PAGE_TITLE}
      pageDescription={PAGE_DESCRIPTION}
      heroTitlePrefix="Waxing "
      heroTitleHighlight="Services"
      heroSubtitle="Smooth, comfortable waxing treatments performed with gentle care and strict hygiene"
      breadcrumbLabel="Waxing Services"
      initialCategory="Waxing"
    />
  );
}
