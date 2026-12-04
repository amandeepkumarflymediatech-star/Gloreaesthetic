import type { Metadata } from 'next';
import { LegalPage } from '@/components/LegalPage';
import { TERMS_CONDITIONS } from '@/data/legal';
import { getDynamicPageMetadata } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  return getDynamicPageMetadata('/terms-conditions', {
    title: TERMS_CONDITIONS.seo.title,
    description: TERMS_CONDITIONS.seo.description,
  });
}

export default function TermsConditionsPage() {
  return (
    <LegalPage
      data={TERMS_CONDITIONS}
      pathname="/terms-conditions"
      breadcrumbLabel="Terms & Conditions"
    />
  );
}
