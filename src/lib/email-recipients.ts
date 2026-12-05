const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface ParsedEmailRecipients {
  valid: string[];
  invalid: string[];
}

function extractEmailAddress(entry: string): string {
  const angleMatch = entry.match(/<([^<>]+)>$/);
  return (angleMatch ? angleMatch[1] : entry).trim();
}

/**
 * Splits a comma-, semicolon-, or newline-delimited string of email addresses
 * into validated, case-insensitively deduplicated recipients and invalid entries.
 */
export function parseEmailRecipientsDetailed(raw?: string | null): ParsedEmailRecipients {
  if (!raw) {
    return { valid: [], invalid: [] };
  }

  const tokens = raw
    .split(/[,;\n\r]+/)
    .map((part) => part.trim())
    .filter(Boolean);

  const valid: string[] = [];
  const invalid: string[] = [];
  const seen = new Set<string>();

  for (const token of tokens) {
    const address = extractEmailAddress(token);
    if (!EMAIL_REGEX.test(address)) {
      invalid.push(token);
      continue;
    }

    const normalizedKey = address.toLowerCase();
    if (!seen.has(normalizedKey)) {
      seen.add(normalizedKey);
      valid.push(token);
    }
  }

  return { valid, invalid };
}

export function parseEmailRecipients(raw?: string | null): string[] {
  return parseEmailRecipientsDetailed(raw).valid;
}

export function formatEmailRecipients(list: string[]): string {
  return list.join(', ');
}

export function normalizeEmailKey(entry: string): string {
  return extractEmailAddress(entry).toLowerCase();
}
