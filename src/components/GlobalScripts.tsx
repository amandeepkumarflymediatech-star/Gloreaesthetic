import Script from 'next/script';
import { parseFooterSnippet, parseHeadSnippet } from '@/lib/script-parser';

export function GlobalHeadScripts({ html }: { html: string }) {
  const parsed = parseHeadSnippet(html);

  return (
    <>
      {parsed.metas.map((meta, i) => (
        <meta
          key={`g-meta-${i}`}
          name={meta.name}
          {...(meta.property ? { property: meta.property } : {})}
          content={meta.content}
        />
      ))}
      {parsed.links.map((link, i) => (
        <link key={`g-link-${i}`} rel={link.rel} href={link.href} type={link.type} />
      ))}
      {parsed.styles.map((css, i) => (
        <style key={`g-style-${i}`} dangerouslySetInnerHTML={{ __html: css }} />
      ))}
      {parsed.scripts.map((scr) =>
        scr.src ? (
          <script
            key={scr.id}
            id={scr.id}
            src={scr.src}
            async={scr.async}
            defer={scr.defer}
            type={scr.type}
          />
        ) : (
          <script
            key={scr.id}
            id={scr.id}
            type={scr.type}
            dangerouslySetInnerHTML={{ __html: scr.inlineCode || '' }}
          />
        )
      )}
    </>
  );
}

export function GlobalFooterScripts({ html }: { html: string }) {
  const parsed = parseFooterSnippet(html);

  return (
    <>
      {parsed.rawHtml && <div dangerouslySetInnerHTML={{ __html: parsed.rawHtml }} />}
      {parsed.scripts.map((scr) =>
        scr.src ? (
          <Script
            key={scr.id}
            id={scr.id}
            src={scr.src}
            strategy="afterInteractive"
            type={scr.type}
          />
        ) : (
          <Script key={scr.id} id={scr.id} strategy="afterInteractive" type={scr.type}>
            {scr.inlineCode || ''}
          </Script>
        )
      )}
    </>
  );
}
