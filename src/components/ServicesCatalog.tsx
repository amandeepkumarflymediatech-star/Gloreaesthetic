'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { SERVICE_CATEGORIES, SERVICES, type ServiceCategory } from '@/data/services';
import { useBookingModal } from './BookingContext';

export function ServicesCatalog({
  initialCategory = 'all',
}: {
  initialCategory?: 'all' | ServiceCategory;
}) {
  const searchParams = useSearchParams();
  const { openBookingModal } = useBookingModal();
  const [activeCategory, setActiveCategory] = useState<'all' | ServiceCategory>(initialCategory);

  useEffect(() => {
    const catParam = searchParams.get('cat');
    if (catParam && SERVICE_CATEGORIES.includes(catParam as ServiceCategory)) {
      setActiveCategory(catParam as ServiceCategory);
    }
  }, [searchParams]);

  const filteredServices =
    activeCategory === 'all'
      ? SERVICES
      : SERVICES.filter((service) => service.category === activeCategory);

  return (
    <>
      <div className="services-filter reveal">
        <button
          type="button"
          className={`filter-btn${activeCategory === 'all' ? ' active' : ''}`}
          onClick={() => setActiveCategory('all')}
        >
          All Services
        </button>
        {SERVICE_CATEGORIES.map((category) => (
          <button
            key={category}
            type="button"
            className={`filter-btn${activeCategory === category ? ' active' : ''}`}
            onClick={() => setActiveCategory(category)}
          >
            {category}
          </button>
        ))}
      </div>

      <div className="services-page-grid">
        {filteredServices.map((service) => (
          <div key={service.slug} className="service-page-card reveal visible" data-cat={service.category}>
            <div className="service-page-card-image">
              <img src={service.image} alt={service.name} loading="lazy" />
            </div>
            <div className="service-page-card-body">
              <span className="service-badge">{service.category}</span>
              <h3>{service.name}</h3>
              <div className="service-price">{service.priceLabel}</div>
              <p>{service.shortDescription}</p>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <Link
                  href={`/service/${service.slug}`}
                  className="btn btn-dark"
                  style={{ fontSize: '11px', padding: '10px 22px' }}
                >
                  Learn More
                </Link>
                <button
                  type="button"
                  className="btn btn-outline open-booking-modal"
                  style={{ fontSize: '11px', padding: '10px 22px' }}
                  onClick={() => openBookingModal(service.id)}
                >
                  Book
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
