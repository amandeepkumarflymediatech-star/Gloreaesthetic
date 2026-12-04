import { NextResponse } from 'next/server';
import { SERVICES } from '@/data/services';
import { BUSINESS_INFO } from '@/data/site';
import { createBookingRecord, isDbConfigured } from '@/lib/db';
import {
  isMailConfigured,
  renderEmailTable,
  sendNotificationAndConfirmation,
} from '@/lib/mailer';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (body.website) {
      return NextResponse.json({ success: true });
    }

    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim();
    const phone = String(body.phone || '').trim();
    const serviceName = String(body.service || '').trim();
    const date = String(body.date || '').trim();
    const time = String(body.time || '').trim();
    const notes = String(body.notes || '').trim();

    const errors: string[] = [];
    if (name.length < 2) errors.push('Please enter your full name.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.push('Please enter a valid email address.');
    }
    if (!serviceName) errors.push('Please select a service.');
    if (!date || !time) errors.push('Please select a preferred date and time.');

    if (errors.length > 0) {
      return NextResponse.json({ success: false, errors }, { status: 400 });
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

    const matchedService = SERVICES.find(
      (s) => s.name.toLowerCase() === serviceName.toLowerCase()
    );
    const reference = `GLR-${Date.now().toString().slice(-6)}`;

    const { bookingId, conflict } = await createBookingRecord({
      referenceCode: reference,
      customerName: name,
      customerEmail: email,
      customerPhone: phone,
      appointmentDate: date,
      appointmentTime: time,
      totalPrice: matchedService ? matchedService.price : 0,
      totalDuration: matchedService ? matchedService.duration : 60,
      notes,
      source: 'page',
      services: [
        {
          serviceId: matchedService ? matchedService.id : null,
          serviceName: matchedService ? matchedService.name : serviceName,
          price: matchedService ? matchedService.price : 0,
          durationMinutes: matchedService ? matchedService.duration : 60,
        },
      ],
    });

    if (conflict) {
      return NextResponse.json(
        {
          success: false,
          errors: [
            `The ${time} slot on ${date} is already booked. Please choose another time.`,
          ],
        },
        { status: 409 }
      );
    }

    let emailSent = false;
    if (isMailConfigured()) {
      const rows = [
        { label: 'Reference', value: reference },
        { label: 'Booking ID', value: `#${bookingId}` },
        { label: 'Client Name', value: name },
        { label: 'Email', value: email },
        { label: 'Phone', value: phone || 'Not provided' },
        { label: 'Service', value: serviceName },
        { label: 'Preferred Date', value: date },
        { label: 'Preferred Time', value: time },
        { label: 'Notes', value: notes || 'None' },
      ];

      await sendNotificationAndConfirmation({
        adminSubject: `New Appointment Request (${reference}) — ${serviceName}`,
        adminHtml: renderEmailTable('New Appointment Request', rows),
        adminText: `New Appointment Request (${reference})\nName: ${name}\nEmail: ${email}\nPhone: ${phone || 'Not provided'}\nService: ${serviceName}\nDate: ${date}\nTime: ${time}\nNotes: ${notes || 'None'}`,
        replyTo: email,
        customerEmail: email,
        customerSubject: `Appointment Request Received (${reference}) — ${BUSINESS_INFO.name}`,
        customerHtml: renderEmailTable(
          'Appointment Request Received',
          rows,
          `Thank you, ${name}! We will reach out within 24 hours to confirm your appointment. Need to reschedule? Call ${BUSINESS_INFO.phone}.`
        ),
        customerText: `Hi ${name},\n\nWe have received your appointment request (${reference}) for ${serviceName} on ${date} at ${time}.\nWe will contact you within 24 hours to confirm.\n\n${BUSINESS_INFO.name}\n${BUSINESS_INFO.address.full}\n${BUSINESS_INFO.phone}`,
      });
      emailSent = true;
    }

    return NextResponse.json({
      success: true,
      bookingId,
      reference,
      emailSent,
    });
  } catch (err) {
    console.error('Appointment request error:', err);
    return NextResponse.json(
      {
        success: false,
        errors: ['Failed to process appointment request. Please try again or call us directly.'],
      },
      { status: 500 }
    );
  }
}
