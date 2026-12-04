'use client';

import { useBookingModal } from './BookingContext';

export function BookServiceButton({
  serviceId,
  label = 'Book This Service',
}: {
  serviceId: number;
  label?: string;
}) {
  const { openBookingModal } = useBookingModal();

  return (
    <button
      type="button"
      className="btn btn-dark open-booking-modal"
      onClick={() => openBookingModal(serviceId)}
    >
      <i className="ph ph-calendar-plus" /> {label}
    </button>
  );
}
