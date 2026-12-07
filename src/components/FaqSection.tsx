import type { PublicFaqItem } from '@/lib/content';

export function FaqSection({
  label,
  titlePrefix,
  titleHighlight,
  faqs,
}: {
  label: string;
  titlePrefix: string;
  titleHighlight: string;
  faqs: PublicFaqItem[];
}) {
  if (faqs.length === 0) return null;

  return (
    <section className="faq-section">
      <div className="container">
        <div className="section-header section-header-center reveal">
          <div>
            <span className="section-label">{label}</span>
            <h2 className="section-title">
              {titlePrefix} <em>{titleHighlight}</em>
            </h2>
          </div>
        </div>
        <div className="faq-list reveal">
          {faqs.map((faq) => (
            <details key={faq.id ?? faq.question} className="faq-item">
              <summary>
                {faq.question}
                <i className="ph ph-plus" />
              </summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
