import type { Metadata } from 'next';
import { LegalPage } from '@/components/LegalPage';
import { PRIVACY_POLICY } from '@/data/legal';
import { getDynamicPageMetadata } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  return getDynamicPageMetadata('/privacy-policy', {
    title: PRIVACY_POLICY.seo.title,
    description: PRIVACY_POLICY.seo.description,
  });
}

export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      data={PRIVACY_POLICY}
      pathname="/privacy-policy"
      breadcrumbLabel="Privacy Policy"
    />
  );
}
