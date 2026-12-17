'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState, type CSSProperties } from 'react';
import { DecoratedChristmasTree } from './ChristmasDecor';

interface FlakeSpec {
  left: string;
  size: string;
  duration: string;
  delay: string;
  opacity: number;
  sway: string;
  kind: 'flake' | 'bokeh' | 'star';
  glyph?: string;
}

const SNOWFLAKES: FlakeSpec[] = [
  { left: '2%', size: '14px', duration: '14s', delay: '-2s', opacity: 0.72, sway: '22px', kind: 'flake', glyph: '❄' },
  { left: '6%', size: '6px', duration: '19s', delay: '-9s', opacity: 0.45, sway: '-14px', kind: 'bokeh' },
  { left: '10%', size: '10px', duration: '13.5s', delay: '-5s', opacity: 0.65, sway: '16px', kind: 'star', glyph: '✦' },
  { left: '14%', size: '16px', duration: '12.8s', delay: '-11s', opacity: 0.76, sway: '-24px', kind: 'flake', glyph: '❅' },
  { left: '19%', size: '5px', duration: '21s', delay: '-4s', opacity: 0.42, sway: '16px', kind: 'bokeh' },
  { left: '24%', size: '12px', duration: '15.5s', delay: '-8s', opacity: 0.62, sway: '-18px', kind: 'flake', glyph: '❄' },
  { left: '29%', size: '9px', duration: '17s', delay: '-1s', opacity: 0.58, sway: '14px', kind: 'star', glyph: '✧' },
  { left: '34%', size: '7px', duration: '20s', delay: '-13s', opacity: 0.44, sway: '-20px', kind: 'bokeh' },
  { left: '39%', size: '15px', duration: '14.2s', delay: '-6s', opacity: 0.7, sway: '22px', kind: 'flake', glyph: '❅' },
  { left: '44%', size: '11px', duration: '16s', delay: '-3s', opacity: 0.6, sway: '-14px', kind: 'star', glyph: '✦' },
  { left: '49%', size: '6px', duration: '22s', delay: '-10s', opacity: 0.4, sway: '15px', kind: 'bokeh' },
  { left: '54%', size: '13px', duration: '15s', delay: '-7s', opacity: 0.68, sway: '-18px', kind: 'flake', glyph: '❄' },
  { left: '59%', size: '8px', duration: '18s', delay: '-14s', opacity: 0.54, sway: '14px', kind: 'star', glyph: '✧' },
  { left: '63%', size: '16px', duration: '13.2s', delay: '-4.5s', opacity: 0.74, sway: '-22px', kind: 'flake', glyph: '❅' },
  { left: '68%', size: '6px', duration: '20.5s', delay: '-12s', opacity: 0.45, sway: '18px', kind: 'bokeh' },
  { left: '72%', size: '12px', duration: '15.8s', delay: '-6.5s', opacity: 0.64, sway: '-16px', kind: 'flake', glyph: '❄' },
  { left: '77%', size: '10px', duration: '16.8s', delay: '-2.5s', opacity: 0.6, sway: '14px', kind: 'star', glyph: '✦' },
  { left: '81%', size: '5px', duration: '19.5s', delay: '-8.5s', opacity: 0.42, sway: '-12px', kind: 'bokeh' },
  { left: '86%', size: '15px', duration: '14.4s', delay: '-10.5s', opacity: 0.72, sway: '20px', kind: 'flake', glyph: '❅' },
  { left: '90%', size: '9px', duration: '17.2s', delay: '-3.5s', opacity: 0.58, sway: '-15px', kind: 'star', glyph: '✧' },
  { left: '94%', size: '13px', duration: '15.2s', delay: '-7.5s', opacity: 0.68, sway: '16px', kind: 'flake', glyph: '❄' },
  { left: '98%', size: '7px', duration: '21.5s', delay: '-1.5s', opacity: 0.45, sway: '-14px', kind: 'bokeh' },
];

export function ChristmasEffects() {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || pathname.startsWith('/admin')) {
    return null;
  }

  return (
    <>
      <div className="xmas-snow-layer" aria-hidden="true">
        <div className="xmas-ambient-orb xmas-ambient-orb--gold" />
        <div className="xmas-ambient-orb xmas-ambient-orb--berry" />
        {SNOWFLAKES.map((flake, idx) => (
          <span
            key={idx}
            className={`xmas-snowflake xmas-snowflake--${flake.kind}`}
            style={
              {
                left: flake.left,
                fontSize: flake.size,
                width: flake.kind === 'bokeh' ? flake.size : undefined,
                height: flake.kind === 'bokeh' ? flake.size : undefined,
                opacity: flake.opacity,
                animationDuration: flake.duration,
                animationDelay: flake.delay,
                '--xmas-sway': flake.sway,
              } as CSSProperties
            }
          >
            {flake.glyph || ''}
          </span>
        ))}
      </div>
      <div className="xmas-corner-tree" aria-hidden="true">
        <DecoratedChristmasTree />
      </div>
    </>
  );
}
