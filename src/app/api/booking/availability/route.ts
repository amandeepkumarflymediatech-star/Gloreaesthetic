import { NextResponse } from 'next/server';
import { getBookedTimesForDate, isDbConfigured } from '@/lib/db';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const date = (searchParams.get('date') || '').trim();

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json(
      { success: false, error: 'Invalid date format. Expected YYYY-MM-DD.' },
      { status: 400 }
    );
  }

  if (!isDbConfigured()) {
    return NextResponse.json({
      success: true,
      date,
      bookedTimes: [],
      dbConfigured: false,
    });
  }

  try {
    const bookedTimes = await getBookedTimesForDate(date);
    return NextResponse.json({
      success: true,
      date,
      bookedTimes,
      dbConfigured: true,
    });
  } catch (err) {
    console.error('Availability lookup error:', err);
    return NextResponse.json(
      { success: false, error: 'Unable to check availability.' },
      { status: 500 }
    );
  }
}
