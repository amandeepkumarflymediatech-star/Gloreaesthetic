'use client';

import { useEffect, useState } from 'react';
import { HOME_DATA } from '@/data/home';

export function TestimonialsSlider() {
  const [current, setCurrent] = useState(0);
  const total = HOME_DATA.testimonials.length;

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % total);
    }, 6000);
    return () => clearInterval(timer);
  }, [total]);

  const goToSlide = (idx: number) => {
    setCurrent(((idx % total) + total) % total);
  };

  return (
    <div className="testimonials-slider reveal">
      <div
        className="testimonials-track"
        style={{ transform: `translateX(-${current * 100}%)` }}
      >
        {HOME_DATA.testimonials.map((item) => (
          <div key={item.author} className="testimonial-card">
            <div className="testimonial-inner">
              <div className="testimonial-stars">★★★★★</div>
              <p className="testimonial-quote">{item.quote}</p>
              <span className="testimonial-author">{item.author}</span>
            </div>
          </div>
        ))}
      </div>
      <div className="slider-controls">
        <button
          type="button"
          className="slider-btn"
          id="slider-prev"
          aria-label="Previous"
          onClick={() => goToSlide(current - 1)}
        >
          <i className="ph ph-caret-left" />
        </button>
        <div className="slider-dots">
          {HOME_DATA.testimonials.map((item, i) => (
            <button
              key={item.author}
              type="button"
              className={`slider-dot${i === current ? ' active' : ''}`}
              aria-label={`Slide ${i + 1}`}
              onClick={() => goToSlide(i)}
            />
          ))}
        </div>
        <button
          type="button"
          className="slider-btn"
          id="slider-next"
          aria-label="Next"
          onClick={() => goToSlide(current + 1)}
        >
          <i className="ph ph-caret-right" />
        </button>
      </div>
    </div>
  );
}
