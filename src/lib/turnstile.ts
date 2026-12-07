interface TurnstileVerifyResponse {
  success: boolean;
  'error-codes'?: string[];
}

export function getTurnstileSiteKey(): string {
  return (
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ||
    process.env.TURNSTILE_SITE_KEY ||
    ''
  ).trim();
}

export function getTurnstileSecretKey(): string {
  return (process.env.TURNSTILE_SECRET_KEY || '').trim();
}

export function isTurnstileConfigured(): boolean {
  return Boolean(getTurnstileSecretKey());
}

export function getClientIpFromRequest(req: Request): string | undefined {
  const cfIp = req.headers.get('cf-connecting-ip')?.trim();
  if (cfIp) return cfIp;

  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }

  return req.headers.get('x-real-ip')?.trim() || undefined;
}

export async function verifyTurnstileToken(
  token: string,
  remoteIp?: string
): Promise<{ success: boolean; skipped?: boolean; error?: string }> {
  const secret = getTurnstileSecretKey();
  if (!secret) {
    return { success: true, skipped: true };
  }

  const cleanToken = token.trim();
  if (!cleanToken) {
    return {
      success: false,
      error: 'Please complete the CAPTCHA verification.',
    };
  }

  try {
    const params = new URLSearchParams({
      secret,
      response: cleanToken,
    });
    if (remoteIp) {
      params.set('remoteip', remoteIp);
    }

    const res = await fetch(
      'https://challenges.cloudflare.com/turnstile/v0/siteverify',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: params.toString(),
        cache: 'no-store',
        signal: AbortSignal.timeout(8000),
      }
    );

    if (!res.ok) {
      console.error('Turnstile siteverify HTTP error:', res.status);
      return {
        success: false,
        error: 'CAPTCHA verification service is unavailable. Please try again.',
      };
    }

    const data = (await res.json()) as TurnstileVerifyResponse;
    if (!data.success) {
      console.warn('Turnstile verification failed:', data['error-codes'] || []);
      return {
        success: false,
        error: 'CAPTCHA verification failed. Please try again.',
      };
    }

    return { success: true };
  } catch (err) {
    console.error('Turnstile verification error:', err);
    return {
      success: false,
      error: 'Unable to verify CAPTCHA right now. Please try again.',
    };
  }
}
