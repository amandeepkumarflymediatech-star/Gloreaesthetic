import type { Metadata } from 'next';
import { ServicesLandingPage } from '@/components/ServicesLandingPage';
import { getDynamicPageMetadata } from '@/lib/seo';

const PAGE_TITLE = 'Facials & Skin Treatments in Chestermere - Glore Aesthetic';
const PAGE_DESCRIPTION =
  'Book results-focused facials and skin treatments in Chestermere, including oxygen facial, dermaplaning, hydrating glow facial and back facial.';

export async function generateMetadata(): Promise<Metadata> {
  return getDynamicPageMetadata('/skin-treatments', {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
  });
}

export default function SkinTreatmentsPage() {
  return (
    <ServicesLandingPage
      pathname="/skin-treatments"
      pageTitle={PAGE_TITLE}
      pageDescription={PAGE_DESCRIPTION}
      initialCategory="all"
    />
  );
}
