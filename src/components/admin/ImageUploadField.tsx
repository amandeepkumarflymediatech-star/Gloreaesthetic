'use client';

import { useRef, useState, type ChangeEvent } from 'react';

export function ImageUploadField({
  label,
  value,
  onChange,
  folder = 'blog',
  placeholder,
  onNotice,
}: {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  folder?: 'blog' | 'seo';
  placeholder?: string;
  onNotice?: (notice: { ok: boolean; text: string }) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [showLibrary, setShowLibrary] = useState(false);
  const [libraryFiles, setLibraryFiles] = useState<Array<{ name: string; url: string }>>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  async function loadLibrary() {
    try {
      const res = await fetch(`/api/admin/uploads?folder=${folder}`);
      const data = await res.json();
      if (data.success && Array.isArray(data.files)) {
        setLibraryFiles(data.files);
      }
    } catch {
      // Ignore library fetch errors
    }
  }

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('folder', folder);
      formData.append('file', file);

      const res = await fetch('/api/admin/uploads', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.success && data.url) {
        onChange(data.url);
        onNotice?.({ ok: true, text: `Image uploaded to ${data.url}` });
        if (showLibrary) {
          void loadLibrary();
        }
      } else {
        onNotice?.({ ok: false, text: data.error || 'Image upload failed.' });
      }
    } catch {
      onNotice?.({ ok: false, text: 'Network error uploading image.' });
    } finally {
      setUploading(false);
    }
  }

  async function toggleLibrary() {
    const next = !showLibrary;
    setShowLibrary(next);
    if (next) {
      await loadLibrary();
    }
  }

  return (
    <div className="admin-field">
      <label>{label}</label>
      <div className="admin-upload-row">
        <input
          type="text"
          className="admin-input"
          placeholder={placeholder || `/api/uploads/${folder}/...`}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
          style={{ display: 'none' }}
          onChange={handleFileChange}
        />
        <button
          type="button"
          className="admin-btn admin-btn-accent admin-btn-sm"
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
        >
          <i className="ph ph-upload-simple" />
          {uploading ? 'Uploading…' : 'Upload'}
        </button>
        <button
          type="button"
          className="admin-btn admin-btn-outline admin-btn-sm"
          onClick={toggleLibrary}
        >
          {showLibrary ? 'Hide Gallery' : 'Choose Local'}
        </button>
      </div>

      {value && (
        <div className="admin-image-preview">
          <img src={value} alt={`${label} preview`} />
          <span style={{ fontSize: '12px', color: '#6e6a66', wordBreak: 'break-all' }}>
            {value}
          </span>
        </div>
      )}

      {showLibrary && (
        <div className="admin-upload-picker">
          {libraryFiles.length === 0 ? (
            <span style={{ fontSize: '12px', color: '#6e6a66' }}>
              No uploaded images found yet.
            </span>
          ) : (
            libraryFiles.map((file) => (
              <button
                key={file.name}
                type="button"
                className={`admin-upload-thumb ${value === file.url ? 'active' : ''}`}
                onClick={() => {
                  onChange(file.url);
                  setShowLibrary(false);
                }}
                title={file.name}
              >
                <img src={file.url} alt={file.name} />
                <span>{file.name}</span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
