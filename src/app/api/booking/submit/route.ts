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
      return NextResponse.json({ success: true, reference: 'GLR-OK' });
    }

    const serviceIds: number[] = Array.isArray(body.serviceIds)
      ? body.serviceIds.map(Number).filter(Boolean)
      : [];
    const selectedServices = serviceIds
      .map((id) => SERVICES.find((s) => s.id === id))
      .filter((s): s is NonNullable<typeof s> => Boolean(s));

    const date = String(body.date || '').trim();
    const time = String(body.time || '').trim();
    const firstName = String(body.firstName || '').trim();
    const lastName = String(body.lastName || '').trim();
    const phone = String(body.phone || '').trim();
    const email = String(body.email || '').trim();
    const notes = String(body.notes || '').trim();

    if (
      selectedServices.length === 0 ||
      !date ||
      !time ||
      !firstName ||
      !lastName ||
      !phone ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return NextResponse.json(
        { success: false, error: 'Missing or invalid booking details.' },
        { status: 400 }
      );
    }

    if (!isDbConfigured()) {
      return NextResponse.json(
        {
          success: false,
          error:
            'MySQL database is not configured yet. Please set MYSQL_* or DATABASE_URL in .env.local.',
        },
        { status: 500 }
      );
    }

    const reference = `GLR-${Date.now().toString().slice(-6)}`;
    const totalPrice = selectedServices.reduce((sum, s) => sum + s.price, 0);
    const totalDuration = selectedServices.reduce((sum, s) => sum + s.duration, 0);
    const servicesSummary = selectedServices.map((s) => `${s.name} (${s.priceLabel})`).join(', ');
    const fullName = `${firstName} ${lastName}`;

    const { bookingId, conflict } = await createBookingRecord({
      referenceCode: reference,
      customerName: fullName,
      customerEmail: email,
      customerPhone: `+1 ${phone}`,
      appointmentDate: date,
      appointmentTime: time,
      totalPrice,
      totalDuration,
      notes,
      source: 'modal',
      services: selectedServices.map((s) => ({
        serviceId: s.id,
        serviceName: s.name,
        price: s.price,
        durationMinutes: s.duration,
      })),
    });

    if (conflict) {
      return NextResponse.json(
        {
          success: false,
          error: `The ${time} slot on ${date} was just booked. Please select another time.`,
        },
        { status: 409 }
      );
    }

    let emailSent = false;
    if (isMailConfigured()) {
      const rows = [
        { label: 'Reference', value: reference },
        { label: 'Booking ID', value: `#${bookingId}` },
        { label: 'Client Name', value: fullName },
        { label: 'Phone', value: `+1 ${phone}` },
        { label: 'Email', value: email },
        { label: 'Services', value: servicesSummary },
        { label: 'Date', value: date },
        { label: 'Time', value: time },
        { label: 'Est. Duration', value: `${totalDuration} minutes` },
        { label: 'Est. Total', value: `$${totalPrice} CAD` },
        { label: 'Notes', value: notes || 'None' },
      ];

      await sendNotificationAndConfirmation({
        adminSubject: `New Booking (${reference}) — ${fullName} on ${date} at ${time}`,
        adminHtml: renderEmailTable('New Online Booking', rows),
        adminText: `New Online Booking (${reference})\nClient: ${fullName}\nPhone: +1 ${phone}\nEmail: ${email}\nServices: ${servicesSummary}\nDate: ${date} at ${time}\nDuration: ${totalDuration} min\nTotal: $${totalPrice} CAD\nNotes: ${notes || 'None'}`,
        replyTo: email,
        customerEmail: email,
        customerSubject: `Booking Request Received (${reference}) — ${BUSINESS_INFO.name}`,
        customerHtml: renderEmailTable(
          'Your Booking Request Is Received',
          rows,
          `Thank you, ${firstName}! We look forward to welcoming you at ${BUSINESS_INFO.address.full}. Questions? Call ${BUSINESS_INFO.phone}.`
        ),
        customerText: `Hi ${firstName},\n\nYour booking request (${reference}) for ${servicesSummary} on ${date} at ${time} has been received.\n\nLocation: ${BUSINESS_INFO.address.full}\nPhone: ${BUSINESS_INFO.phone}`,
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
    console.error('Booking submit error:', err);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to complete booking. Please try again or call us directly.',
      },
      { status: 500 }
    );
  }
}
