export interface ParsedScriptTag {
  id: string;
  src?: string;
  inlineCode?: string;
  async?: boolean;
  defer?: boolean;
  type?: string;
}

export interface ParsedMetaTag {
  name?: string;
  property?: string;
  content?: string;
}

export interface ParsedLinkTag {
  rel?: string;
  href?: string;
  type?: string;
}

export interface ParsedHeadSnippet {
  scripts: ParsedScriptTag[];
  metas: ParsedMetaTag[];
  links: ParsedLinkTag[];
  styles: string[];
}

export interface ParsedFooterSnippet {
  scripts: ParsedScriptTag[];
  rawHtml: string;
}

function parseAttr(attrString: string, attrName: string): string | undefined {
  const regex = new RegExp(`${attrName}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i');
  const match = attrString.match(regex);
  return match ? (match[1] ?? match[2] ?? match[3]) : undefined;
}

export function parseHeadSnippet(html: string): ParsedHeadSnippet {
  const scripts: ParsedScriptTag[] = [];
  const metas: ParsedMetaTag[] = [];
  const links: ParsedLinkTag[] = [];
  const styles: string[] = [];

  if (!html?.trim()) {
    return { scripts, metas, links, styles };
  }

  let idx = 0;
  for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const attrs = match[1] || '';
    const body = (match[2] || '').trim();
    const src = parseAttr(attrs, 'src');
    const type = parseAttr(attrs, 'type');
    const id = parseAttr(attrs, 'id') || `global-head-script-${idx++}`;
    scripts.push({
      id,
      src,
      inlineCode: body || undefined,
      async: /\basync\b/i.test(attrs),
      defer: /\bdefer\b/i.test(attrs),
      type,
    });
  }

  for (const match of html.matchAll(/<meta\b([^>]*)\/?>/gi)) {
    const attrs = match[1] || '';
    const name = parseAttr(attrs, 'name');
    const property = parseAttr(attrs, 'property');
    const content = parseAttr(attrs, 'content');
    if (content !== undefined && (name || property)) {
      metas.push({ name, property, content });
    }
  }

  for (const match of html.matchAll(/<link\b([^>]*)\/?>/gi)) {
    const attrs = match[1] || '';
    const rel = parseAttr(attrs, 'rel');
    const href = parseAttr(attrs, 'href');
    const type = parseAttr(attrs, 'type');
    if (rel && href) {
      links.push({ rel, href, type });
    }
  }

  for (const match of html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
    const css = (match[1] || '').trim();
    if (css) styles.push(css);
  }

  return { scripts, metas, links, styles };
}

export function parseFooterSnippet(html: string): ParsedFooterSnippet {
  const scripts: ParsedScriptTag[] = [];
  if (!html?.trim()) {
    return { scripts, rawHtml: '' };
  }

  let idx = 0;
  const rawHtml = html
    .replace(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi, (_, attrs: string, body: string) => {
      const src = parseAttr(attrs, 'src');
      const type = parseAttr(attrs, 'type');
      const id = parseAttr(attrs, 'id') || `global-footer-script-${idx++}`;
      scripts.push({
        id,
        src,
        inlineCode: body.trim() || undefined,
        async: /\basync\b/i.test(attrs),
        defer: /\bdefer\b/i.test(attrs),
        type,
      });
      return '';
    })
    .trim();

  return { scripts, rawHtml };
}
