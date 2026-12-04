import { NextResponse } from 'next/server';
import { BUSINESS_INFO } from '@/data/site';
import { requireAdminApi } from '@/lib/admin-auth';
import {
  getEmailNotificationSettings,
  isDbConfigured,
  saveEmailNotificationSettings,
} from '@/lib/db';
import {
  formatEmailRecipients,
  parseEmailRecipientsDetailed,
} from '@/lib/email-recipients';
import {
  getEnvNotificationRecipients,
  isMailConfigured,
  resolveNotificationRecipients,
} from '@/lib/mailer';

export async function GET() {
  const unauth = await requireAdminApi();
  if (unauth) return unauth;

  const envFallback = getEnvNotificationRecipients();
  const mailConfigured = isMailConfigured();

  if (!isDbConfigured()) {
    return NextResponse.json(
      {
        success: false,
        error: 'MySQL is not configured in .env.local.',
        mailConfigured,
        envFallback: {
          toEmails: envFallback.to.length > 0 ? envFallback.to : [BUSINESS_INFO.email],
          ccEmails: envFallback.cc,
          bccEmails: envFallback.bcc,
        },
      },
      { status: 500 }
    );
  }

  try {
    const saved = await getEmailNotificationSettings();
    const effective = await resolveNotificationRecipients();

    return NextResponse.json({
      success: true,
      mailConfigured,
      toEmails: saved.toEmails,
      ccEmails: saved.ccEmails,
      bccEmails: saved.bccEmails,
      envFallback: {
        toEmails: envFallback.to.length > 0 ? envFallback.to : [BUSINESS_INFO.email],
        ccEmails: envFallback.cc,
        bccEmails: envFallback.bcc,
      },
      effective,
    });
  } catch (err) {
    console.error('Admin get email settings error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to load email settings.' },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request) {
  const unauth = await requireAdminApi();
  if (unauth) return unauth;

  if (!isDbConfigured()) {
    return NextResponse.json(
      { success: false, error: 'MySQL is not configured in .env.local.' },
      { status: 500 }
    );
  }

  try {
    const body = await req.json();
    const parsedTo = parseEmailRecipientsDetailed(String(body.toEmails || ''));
    const parsedCc = parseEmailRecipientsDetailed(String(body.ccEmails || ''));
    const parsedBcc = parseEmailRecipientsDetailed(String(body.bccEmails || ''));

    const allInvalid = [...parsedTo.invalid, ...parsedCc.invalid, ...parsedBcc.invalid];
    if (allInvalid.length > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `Please enter valid email addresses. Invalid: ${allInvalid.join(', ')}`,
        },
        { status: 400 }
      );
    }

    const normalized = {
      toEmails: formatEmailRecipients(parsedTo.valid),
      ccEmails: formatEmailRecipients(parsedCc.valid),
      bccEmails: formatEmailRecipients(parsedBcc.valid),
    };

    await saveEmailNotificationSettings(normalized);
    const effective = await resolveNotificationRecipients();

    return NextResponse.json({
      success: true,
      ...normalized,
      effective,
    });
  } catch (err) {
    console.error('Admin save email settings error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to save email settings.' },
      { status: 500 }
    );
  }
}
