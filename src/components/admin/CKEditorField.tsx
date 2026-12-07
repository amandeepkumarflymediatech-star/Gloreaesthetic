'use client';

import dynamic from 'next/dynamic';

const CKEditorInner = dynamic(() => import('./CKEditorInner'), {
  ssr: false,
  loading: () => (
    <div
      style={{
        minHeight: '340px',
        border: '1px solid #d8d0c6',
        borderRadius: '4px',
        padding: '16px',
        background: '#faf8f5',
        color: '#6e6a66',
        fontSize: '14px',
      }}
    >
      Loading CKEditor…
    </div>
  ),
});

export function CKEditorField({
  value,
  onChange,
}: {
  value: string;
  onChange: (html: string) => void;
}) {
  return <CKEditorInner value={value} onChange={onChange} />;
}
