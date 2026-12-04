import nodemailer from 'nodemailer';
import { BUSINESS_INFO } from '@/data/site';
import { getEmailNotificationSettings, isDbConfigured } from '@/lib/db';
import { normalizeEmailKey, parseEmailRecipients } from '@/lib/email-recipients';

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function isMailConfigured(): boolean {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

function createTransporter() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || '587');
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    throw new Error(
      'Email service is not configured. Please set SMTP_HOST, SMTP_USER, and SMTP_PASS in .env.local.'
    );
  }

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  });
}

export interface EmailRow {
  label: string;
  value: string;
}

export function renderEmailTable(heading: string, rows: EmailRow[], footerNote?: string): string {
  const rowsHtml = rows
    .filter((row) => row.value.trim().length > 0)
    .map(
      (row) => `
      <tr>
        <td style="padding:10px 14px;border-bottom:1px solid #e8e2db;font-weight:600;color:#2b2b2b;width:160px;vertical-align:top;">${escapeHtml(
          row.label
        )}</td>
        <td style="padding:10px 14px;border-bottom:1px solid #e8e2db;color:#55504c;white-space:pre-line;">${escapeHtml(
          row.value
        )}</td>
      </tr>`
    )
    .join('');

  return `
  <div style="font-family:Arial,Helvetica,sans-serif;background:#f8f6f3;padding:24px;color:#2b2b2b;">
    <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e8e2db;border-radius:4px;overflow:hidden;">
      <div style="background:#2b2b2b;color:#ffffff;padding:20px 24px;">
        <div style="font-size:11px;letter-spacing:3px;text-transform:uppercase;color:#c8b29a;margin-bottom:6px;">Glore Aesthetic</div>
        <h2 style="margin:0;font-size:20px;font-weight:500;">${escapeHtml(heading)}</h2>
      </div>
      <div style="padding:20px 24px;">
        <table style="width:100%;border-collapse:collapse;font-size:14px;line-height:1.5;">
          ${rowsHtml}
        </table>
        ${
          footerNote
            ? `<p style="margin:18px 0 0;font-size:13px;color:#6e6a66;line-height:1.6;">${escapeHtml(
                footerNote
              )}</p>`
            : ''
        }
      </div>
    </div>
  </div>`;
}

export interface ResolvedNotificationRecipients {
  to: string[];
  cc: string[];
  bcc: string[];
  replyTo: string;
}

export function getEnvNotificationRecipients() {
  return {
    to: parseEmailRecipients(process.env.CONTACT_TO_EMAIL),
    cc: parseEmailRecipients(process.env.CONTACT_CC_EMAIL),
    bcc: parseEmailRecipients(process.env.CONTACT_BCC_EMAIL),
  };
}

function excludeDuplicates(list: string[], alreadyIncluded: Set<string>): string[] {
  const result: string[] = [];
  for (const entry of list) {
    const key = normalizeEmailKey(entry);
    if (!alreadyIncluded.has(key)) {
      alreadyIncluded.add(key);
      result.push(entry);
    }
  }
  return result;
}

export async function resolveNotificationRecipients(): Promise<ResolvedNotificationRecipients> {
  const envRecipients = getEnvNotificationRecipients();
  let dbTo: string[] = [];
  let dbCc: string[] = [];
  let dbBcc: string[] = [];

  if (isDbConfigured()) {
    try {
      const saved = await getEmailNotificationSettings();
      dbTo = parseEmailRecipients(saved.toEmails);
      dbCc = parseEmailRecipients(saved.ccEmails);
      dbBcc = parseEmailRecipients(saved.bccEmails);
    } catch (err) {
      console.error('Failed to read notification recipients from DB, falling back to env:', err);
    }
  }

  const rawTo = dbTo.length > 0 ? dbTo : envRecipients.to;
  const to = rawTo.length > 0 ? rawTo : [BUSINESS_INFO.email];
  const seen = new Set(to.map(normalizeEmailKey));

  const cc = excludeDuplicates(dbCc.length > 0 ? dbCc : envRecipients.cc, seen);
  const bcc = excludeDuplicates(dbBcc.length > 0 ? dbBcc : envRecipients.bcc, seen);

  return {
    to,
    cc,
    bcc,
    replyTo: to[0] || BUSINESS_INFO.email,
  };
}

export async function sendNotificationAndConfirmation({
  adminSubject,
  adminHtml,
  adminText,
  replyTo,
  customerEmail,
  customerSubject,
  customerHtml,
  customerText,
}: {
  adminSubject: string;
  adminHtml: string;
  adminText: string;
  replyTo: string;
  customerEmail?: string;
  customerSubject?: string;
  customerHtml?: string;
  customerText?: string;
}) {
  const transporter = createTransporter();
  const fromAddress =
    process.env.SMTP_FROM || `"${BUSINESS_INFO.name}" <${process.env.SMTP_USER}>`;
  const recipients = await resolveNotificationRecipients();

  await transporter.sendMail({
    from: fromAddress,
    to: recipients.to,
    ...(recipients.cc.length > 0 ? { cc: recipients.cc } : {}),
    ...(recipients.bcc.length > 0 ? { bcc: recipients.bcc } : {}),
    replyTo,
    subject: adminSubject,
    text: adminText,
    html: adminHtml,
  });

  if (customerEmail && customerSubject && customerHtml && customerText) {
    await transporter.sendMail({
      from: fromAddress,
      to: customerEmail,
      replyTo: recipients.replyTo,
      subject: customerSubject,
      text: customerText,
      html: customerHtml,
    });
  }
}
