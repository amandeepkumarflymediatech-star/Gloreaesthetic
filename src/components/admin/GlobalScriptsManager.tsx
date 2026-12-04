'use client';

import { useEffect, useState, type FormEvent } from 'react';

const HEADER_TEMPLATES = [
  {
    label: '+ Google Search Console Meta',
    code: '<meta name="google-site-verification" content="YOUR_VERIFICATION_CODE" />',
  },
  {
    label: '+ Google Tag Manager (Head)',
    code: `<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','GTM-XXXXXXX');</script>`,
  },
  {
    label: '+ Meta Pixel',
    code: `<script>!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','YOUR_PIXEL_ID');fbq('track','PageView');</script>`,
  },
];

const FOOTER_TEMPLATES = [
  {
    label: '+ External Chat / Widget Script',
    code: '<script src="https://example.com/widget.js" async></script>',
  },
  {
    label: '+ Custom Inline Footer Script',
    code: `<script>\n  console.log('Glore Aesthetic footer script loaded');\n</script>`,
  },
];

export function GlobalScriptsManager() {
  const [headerScripts, setHeaderScripts] = useState('');
  const [footerScripts, setFooterScripts] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    fetch('/api/admin/scripts')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setHeaderScripts(data.headerScripts || '');
          setFooterScripts(data.footerScripts || '');
        } else {
          setNotice({ ok: false, text: data.error || 'Could not load global scripts.' });
        }
      })
      .catch(() => setNotice({ ok: false, text: 'Network error loading global scripts.' }))
      .finally(() => setLoading(false));
  }, []);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setNotice(null);

    try {
      const res = await fetch('/api/admin/scripts', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ headerScripts, footerScripts }),
      });
      const data = await res.json();
      if (data.success) {
        setNotice({
          ok: true,
          text: 'Global Header & Footer scripts saved to MySQL and applied site-wide.',
        });
      } else {
        setNotice({ ok: false, text: data.error || 'Failed to save global scripts.' });
      }
    } catch {
      setNotice({ ok: false, text: 'Network error saving global scripts.' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="admin-card">
      <p style={{ color: '#6e6a66', fontSize: '14px', marginBottom: '18px' }}>
        Paste tracking tags, verification meta tags, pixels, or chat widget scripts below. Header
        scripts are injected inside <code>&lt;head&gt;</code>; footer scripts run at the end of{' '}
        <code>&lt;body&gt;</code> across all public pages.
      </p>

      {notice && (
        <div className={`admin-alert ${notice.ok ? 'admin-alert-ok' : 'admin-alert-err'}`}>
          {notice.text}
        </div>
      )}

      {loading ? (
        <p>Loading global scripts…</p>
      ) : (
        <form onSubmit={handleSave}>
          <div className="admin-field" style={{ marginBottom: '24px' }}>
            <label htmlFor="global-header-scripts">
              Global Header Scripts (Injected in &lt;head&gt;)
            </label>
            <div className="admin-toolbar">
              {HEADER_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.label}
                  type="button"
                  className="admin-btn admin-btn-outline admin-btn-sm"
                  onClick={() =>
                    setHeaderScripts((prev) => (prev ? `${prev}\n${tpl.code}` : tpl.code))
                  }
                >
                  {tpl.label}
                </button>
              ))}
            </div>
            <textarea
              id="global-header-scripts"
              rows={9}
              className="admin-textarea admin-code"
              placeholder="Paste <script>, <meta>, <link>, or <style> tags here..."
              value={headerScripts}
              onChange={(e) => setHeaderScripts(e.target.value)}
            />
          </div>

          <div className="admin-field" style={{ marginBottom: '20px' }}>
            <label htmlFor="global-footer-scripts">
              Global Footer Scripts (Injected before &lt;/body&gt;)
            </label>
            <div className="admin-toolbar">
              {FOOTER_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.label}
                  type="button"
                  className="admin-btn admin-btn-outline admin-btn-sm"
                  onClick={() =>
                    setFooterScripts((prev) => (prev ? `${prev}\n${tpl.code}` : tpl.code))
                  }
                >
                  {tpl.label}
                </button>
              ))}
            </div>
            <textarea
              id="global-footer-scripts"
              rows={9}
              className="admin-textarea admin-code"
              placeholder="Paste <script>, <noscript>, or widget HTML snippets here..."
              value={footerScripts}
              onChange={(e) => setFooterScripts(e.target.value)}
            />
          </div>

          <button type="submit" disabled={saving} className="admin-btn admin-btn-primary">
            {saving ? 'Saving Scripts…' : 'Save Global Header & Footer Scripts'}
          </button>
        </form>
      )}
    </div>
  );
}
