'use client';

import React, { createContext, useCallback, useContext, useState } from 'react';

interface BookingContextValue {
  isOpen: boolean;
  preselectedServiceId: number | null;
  openBookingModal: (serviceId?: number | null) => void;
  closeBookingModal: () => void;
}

const BookingContext = createContext<BookingContextValue>({
  isOpen: false,
  preselectedServiceId: null,
  openBookingModal: () => {},
  closeBookingModal: () => {},
});

export function BookingProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [preselectedServiceId, setPreselectedServiceId] = useState<number | null>(null);

  const openBookingModal = useCallback((serviceId?: number | null) => {
    setPreselectedServiceId(serviceId ?? null);
    setIsOpen(true);
  }, []);

  const closeBookingModal = useCallback(() => {
    setIsOpen(false);
  }, []);

  return (
    <BookingContext.Provider
      value={{ isOpen, preselectedServiceId, openBookingModal, closeBookingModal }}
    >
      {children}
    </BookingContext.Provider>
  );
}

export function useBookingModal() {
  return useContext(BookingContext);
}
