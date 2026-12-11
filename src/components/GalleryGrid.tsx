'use client';

import { useEffect, useState } from 'react';
import { GALLERY_ITEMS, type GalleryItem } from '@/data/gallery';

export function GalleryGrid() {
  const [selected, setSelected] = useState<GalleryItem | null>(null);

  useEffect(() => {
    if (selected) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [selected]);

  return (
    <>
      <div className="gallery-grid">
        {GALLERY_ITEMS.map((item) => (
          <div
            key={item.src}
            className="gallery-item reveal"
            onClick={() => setSelected(item)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setSelected(item);
              }
            }}
          >
            <img src={item.src} alt={item.alt} loading="lazy" />
            <div className="gallery-item-overlay">
              <i className="ph ph-magnifying-glass-plus" />
            </div>
          </div>
        ))}
      </div>

      <div
        className={`lightbox${selected ? ' open' : ''}`}
        id="lightbox"
        role="dialog"
        aria-modal="true"
        aria-label="Image Preview"
        onClick={(e) => {
          if (e.target === e.currentTarget) setSelected(null);
        }}
      >
        <button
          type="button"
          className="lightbox-close"
          id="lightbox-close"
          aria-label="Close"
          onClick={() => setSelected(null)}
        >
          <i className="ph ph-x" />
        </button>
        {selected && <img src={selected.src} alt={selected.alt} id="lightbox-img" className="lightbox-img" />}
      </div>
    </>
  );
}
