import { NextResponse } from 'next/server';
import { BUSINESS_INFO } from '@/data/site';
import { isDbConfigured, saveContactMessage } from '@/lib/db';
import {
  isMailConfigured,
  renderEmailTable,
  sendNotificationAndConfirmation,
} from '@/lib/mailer';
import { getClientIpFromRequest, verifyTurnstileToken } from '@/lib/turnstile';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (body.website) {
      return NextResponse.json({ success: true });
    }

    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim();
    const phone = String(body.phone || '').trim();
    const message = String(body.message || '').trim();
    const source = message.startsWith('[Blog Consultation Request')
      ? 'blog-sidebar'
      : 'contact-page';

    const errors: string[] = [];
    if (name.length < 2) errors.push('Please enter your full name.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.push('Please enter a valid email address.');
    }
    if (message.length < 3) errors.push('Please enter your message.');

    if (errors.length > 0) {
      return NextResponse.json({ success: false, errors }, { status: 400 });
    }

    const turnstileToken = String(
      body.turnstileToken || body['cf-turnstile-response'] || ''
    );
    const turnstileCheck = await verifyTurnstileToken(
      turnstileToken,
      getClientIpFromRequest(req)
    );
    if (!turnstileCheck.success) {
      return NextResponse.json(
        {
          success: false,
          errors: [turnstileCheck.error || 'CAPTCHA verification failed. Please try again.'],
        },
        { status: 400 }
      );
    }

    if (!isDbConfigured()) {
      return NextResponse.json(
        {
          success: false,
          errors: [
            'MySQL database is not configured yet. Please set MYSQL_* or DATABASE_URL in .env.local.',
          ],
        },
        { status: 500 }
      );
    }

    const contactId = await saveContactMessage({
      name,
      email,
      phone,
      message,
      source,
    });

    let emailSent = false;
    if (isMailConfigured()) {
      const rows = [
        { label: 'Inquiry ID', value: `#${contactId}` },
        { label: 'Name', value: name },
        { label: 'Email', value: email },
        { label: 'Phone', value: phone || 'Not provided' },
        { label: 'Message', value: message },
      ];

      await sendNotificationAndConfirmation({
        adminSubject: `New Contact Inquiry (#${contactId}) from ${name}`,
        adminHtml: renderEmailTable('New Contact Inquiry', rows),
        adminText: `New Contact Inquiry (#${contactId})\nName: ${name}\nEmail: ${email}\nPhone: ${phone || 'Not provided'}\nMessage:\n${message}`,
        replyTo: email,
        customerEmail: email,
        customerSubject: `We received your message — ${BUSINESS_INFO.name}`,
        customerHtml: renderEmailTable(
          'Thank You for Contacting Glore Aesthetic',
          rows,
          `Thank you for reaching out, ${name}. Our team will get back to you shortly. For immediate assistance, call ${BUSINESS_INFO.phone}.`
        ),
        customerText: `Hi ${name},\n\nThank you for contacting ${BUSINESS_INFO.name}. We have received your message and will be in touch soon.\n\nPhone: ${BUSINESS_INFO.phone}\nLocation: ${BUSINESS_INFO.address.full}`,
      });
      emailSent = true;
    }

    return NextResponse.json({
      success: true,
      id: contactId,
      emailSent,
      message: 'Message received.',
    });
  } catch (err) {
    console.error('Contact route error:', err);
    return NextResponse.json(
      {
        success: false,
        errors: ['Failed to save or send message. Please try again or call us directly.'],
      },
      { status: 500 }
    );
  }
}
