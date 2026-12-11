'use client';

import { useEffect, useState, type FormEvent, type KeyboardEvent } from 'react';
import {
  formatEmailRecipients,
  normalizeEmailKey,
  parseEmailRecipientsDetailed,
} from '@/lib/email-recipients';

interface RecipientFieldProps {
  id: string;
  label: string;
  helper: string;
  emails: string[];
  draft: string;
  error: string | null;
  onDraftChange: (value: string) => void;
  onErrorChange: (error: string | null) => void;
  onChange: (next: string[]) => void;
  fallbackEmails?: string[];
}

function mergeValidEmails(existing: string[], additions: string[]): string[] {
  const seen = new Set(existing.map(normalizeEmailKey));
  const merged = [...existing];
  for (const entry of additions) {
    const key = normalizeEmailKey(entry);
    if (!seen.has(key)) {
      seen.add(key);
      merged.push(entry);
    }
  }
  return merged;
}

function RecipientListField({
  id,
  label,
  helper,
  emails,
  draft,
  error,
  onDraftChange,
  onErrorChange,
  onChange,
  fallbackEmails = [],
}: RecipientFieldProps) {
  function addDraftEmails() {
    const trimmed = draft.trim();
    if (!trimmed) return;

    const { valid, invalid } = parseEmailRecipientsDetailed(trimmed);
    if (invalid.length > 0) {
      onErrorChange(`Invalid email address: ${invalid.join(', ')}`);
      return;
    }

    onChange(mergeValidEmails(emails, valid));
    onDraftChange('');
    onErrorChange(null);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addDraftEmails();
    }
  }

  function removeEmail(target: string) {
    const key = normalizeEmailKey(target);
    onChange(emails.filter((item) => normalizeEmailKey(item) !== key));
  }

  return (
    <div className="admin-field" style={{ marginBottom: '22px' }}>
      <label htmlFor={id}>{label}</label>
      <p style={{ color: '#6e6a66', fontSize: '13px', margin: '0 0 6px' }}>{helper}</p>

      <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
        <input
          id={id}
          type="text"
          className="admin-input"
          style={{ flex: '1 1 200px', minWidth: 0 }}
          placeholder="Add email (or paste comma-separated emails) and press Enter"
          value={draft}
          onChange={(e) => {
            onDraftChange(e.target.value);
            if (error) onErrorChange(null);
          }}
          onKeyDown={handleKeyDown}
        />
        <button
          type="button"
          className="admin-btn admin-btn-outline"
          style={{ flexShrink: 0 }}
          onClick={addDraftEmails}
        >
          + Add
        </button>
      </div>

      {error && <div style={{ color: '#b42318', fontSize: '12px', marginTop: '4px' }}>{error}</div>}

      {emails.length > 0 ? (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '10px' }}>
          {emails.map((email) => (
            <span
              key={normalizeEmailKey(email)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '5px 10px',
                borderRadius: '999px',
                background: '#f5f1eb',
                border: '1px solid #d8d0c6',
                fontSize: '13px',
                color: '#2b2b2b',
              }}
            >
              <span>{email}</span>
              <button
                type="button"
                aria-label={`Remove ${email}`}
                onClick={() => removeEmail(email)}
                style={{
                  border: 'none',
                  background: 'transparent',
                  color: '#7a726a',
                  cursor: 'pointer',
                  fontWeight: 700,
                  fontSize: '14px',
                  lineHeight: 1,
                  padding: 0,
                }}
              >
                ×
              </button>
            </span>
          ))}
        </div>
      ) : (
        <div style={{ fontSize: '12px', color: '#7a726a', marginTop: '6px' }}>
          {fallbackEmails.length > 0 ? (
            <>
              Using <code>.env</code> default: <strong>{fallbackEmails.join(', ')}</strong>
            </>
          ) : (
            'No addresses configured.'
          )}
        </div>
      )}
    </div>
  );
}

export function EmailSettingsManager() {
  const [toList, setToList] = useState<string[]>([]);
  const [ccList, setCcList] = useState<string[]>([]);
  const [bccList, setBccList] = useState<string[]>([]);
  const [toDraft, setToDraft] = useState('');
  const [ccDraft, setCcDraft] = useState('');
  const [bccDraft, setBccDraft] = useState('');
  const [toError, setToError] = useState<string | null>(null);
  const [ccError, setCcError] = useState<string | null>(null);
  const [bccError, setBccError] = useState<string | null>(null);
  const [envFallback, setEnvFallback] = useState<{
    toEmails: string[];
    ccEmails: string[];
    bccEmails: string[];
  }>({ toEmails: [], ccEmails: [], bccEmails: [] });
  const [mailConfigured, setMailConfigured] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    fetch('/api/admin/email-settings')
      .then((res) => res.json())
      .then((data) => {
        if (typeof data.mailConfigured === 'boolean') {
          setMailConfigured(data.mailConfigured);
        }
        if (data.envFallback) {
          setEnvFallback(data.envFallback);
        }
        if (data.success) {
          setToList(parseEmailRecipientsDetailed(data.toEmails).valid);
          setCcList(parseEmailRecipientsDetailed(data.ccEmails).valid);
          setBccList(parseEmailRecipientsDetailed(data.bccEmails).valid);
        } else {
          setNotice({ ok: false, text: data.error || 'Could not load email settings.' });
        }
      })
      .catch(() => setNotice({ ok: false, text: 'Network error loading email settings.' }))
      .finally(() => setLoading(false));
  }, []);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setNotice(null);

    const fields = [
      { list: toList, draft: toDraft, setList: setToList, setDraft: setToDraft, setError: setToError },
      { list: ccList, draft: ccDraft, setList: setCcList, setDraft: setCcDraft, setError: setCcError },
      { list: bccList, draft: bccDraft, setList: setBccList, setDraft: setBccDraft, setError: setBccError },
    ];

    const resolvedLists: string[][] = [];
    let hasInvalid = false;

    for (const field of fields) {
      const trimmed = field.draft.trim();
      if (!trimmed) {
        resolvedLists.push(field.list);
        continue;
      }
      const { valid, invalid } = parseEmailRecipientsDetailed(trimmed);
      if (invalid.length > 0) {
        field.setError(`Invalid email address: ${invalid.join(', ')}`);
        hasInvalid = true;
        resolvedLists.push(field.list);
      } else {
        const merged = mergeValidEmails(field.list, valid);
        field.setList(merged);
        field.setDraft('');
        field.setError(null);
        resolvedLists.push(merged);
      }
    }

    if (hasInvalid) {
      setNotice({ ok: false, text: 'Please fix the invalid email address before saving.' });
      return;
    }

    setSaving(true);

    try {
      const res = await fetch('/api/admin/email-settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          toEmails: formatEmailRecipients(resolvedLists[0]),
          ccEmails: formatEmailRecipients(resolvedLists[1]),
          bccEmails: formatEmailRecipients(resolvedLists[2]),
        }),
      });
      const data = await res.json();
      if (data.success) {
        setToList(parseEmailRecipientsDetailed(data.toEmails).valid);
        setCcList(parseEmailRecipientsDetailed(data.ccEmails).valid);
        setBccList(parseEmailRecipientsDetailed(data.bccEmails).valid);
        setNotice({
          ok: true,
          text: 'Notification email recipients saved. New bookings and contact inquiries will deliver to all configured addresses.',
        });
      } else {
        setNotice({ ok: false, text: data.error || 'Failed to save email settings.' });
      }
    } catch {
      setNotice({ ok: false, text: 'Network error saving email settings.' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="admin-card">
      <p style={{ color: '#6e6a66', fontSize: '14px', marginBottom: '18px' }}>
        Configure one or more email addresses to receive salon notifications for new bookings,
        appointment requests, and contact inquiries. Leave a list empty to use the{' '}
        <code>CONTACT_TO_EMAIL</code> / <code>CONTACT_CC_EMAIL</code> /{' '}
        <code>CONTACT_BCC_EMAIL</code> values from your environment file.
      </p>

      {mailConfigured === false && (
        <div className="admin-alert admin-alert-err">
          <strong>SMTP not configured:</strong> Set <code>SMTP_HOST</code>, <code>SMTP_USER</code>
          , and <code>SMTP_PASS</code> in your environment file to enable email delivery.
        </div>
      )}

      {notice && (
        <div className={`admin-alert ${notice.ok ? 'admin-alert-ok' : 'admin-alert-err'}`}>
          {notice.text}
        </div>
      )}

      {loading ? (
        <p>Loading email settings…</p>
      ) : (
        <form onSubmit={handleSave}>
          <RecipientListField
            id="notification-to-emails"
            label="Primary Recipients (To)"
            helper="Every address added here receives booking and contact notifications. The first address is also used as the Reply-To on customer confirmation emails."
            emails={toList}
            draft={toDraft}
            error={toError}
            onDraftChange={setToDraft}
            onErrorChange={setToError}
            onChange={setToList}
            fallbackEmails={envFallback.toEmails}
          />

          <RecipientListField
            id="notification-cc-emails"
            label="CC Recipients (Optional)"
            helper="Additional team members copied visibly on salon notification emails."
            emails={ccList}
            draft={ccDraft}
            error={ccError}
            onDraftChange={setCcDraft}
            onErrorChange={setCcError}
            onChange={setCcList}
            fallbackEmails={envFallback.ccEmails}
          />

          <RecipientListField
            id="notification-bcc-emails"
            label="BCC Recipients (Optional)"
            helper="Hidden recipients who receive a copy of every salon notification email."
            emails={bccList}
            draft={bccDraft}
            error={bccError}
            onDraftChange={setBccDraft}
            onErrorChange={setBccError}
            onChange={setBccList}
            fallbackEmails={envFallback.bccEmails}
          />

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
            <button type="submit" disabled={saving} className="admin-btn admin-btn-primary">
              {saving ? 'Saving…' : 'Save Email Recipients'}
            </button>
            {(toList.length > 0 || ccList.length > 0 || bccList.length > 0) && (
              <button
                type="button"
                className="admin-btn admin-btn-outline"
                onClick={() => {
                  setToList([]);
                  setCcList([]);
                  setBccList([]);
                  setToDraft('');
                  setCcDraft('');
                  setBccDraft('');
                  setToError(null);
                  setCcError(null);
                  setBccError(null);
                }}
              >
                Reset to .env Defaults
              </button>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
