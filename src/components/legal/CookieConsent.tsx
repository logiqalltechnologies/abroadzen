// src/components/legal/CookieConsent.tsx
import React, { useState, useEffect } from 'react';

const COOKIE_NAME = 'abroadzen_cookie_consent';

function persistConsentCookie(value: string) {
  if (typeof document === 'undefined') return;
  const maxAge = 60 * 60 * 24 * 180; // 180 days
  const secure = typeof window !== 'undefined' && window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${COOKIE_NAME}=${encodeURIComponent(value)}; path=/; max-age=${maxAge}; SameSite=Lax${secure}`;
}

export function CookieConsent() {
  const [visible, setVisible] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);
  const [performanceCookies, setPerformanceCookies] = useState(true);
  const [personalizedCookies, setPersonalizedCookies] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const path = window.location.pathname;
    const isAuthRoute = /^\/(login|signup|register|forgot-password|reset-password)(\/|$)/i.test(path);
    if (isAuthRoute) return;

    const handleOpenSettings = () => {
      setShowPreferences(true);
      setVisible(true);
    };
    window.addEventListener('open-cookie-settings', handleOpenSettings);

    const hasLocal = localStorage.getItem('cookie_consent');
    const hasCookie = document.cookie.split('; ').some((row) => row.startsWith(`${COOKIE_NAME}=`));
    let timer: number | undefined;
    if (!hasLocal && !hasCookie) {
      timer = window.setTimeout(() => setVisible(true), 650);
    }
    return () => {
      if (timer) window.clearTimeout(timer);
      window.removeEventListener('open-cookie-settings', handleOpenSettings);
    };
  }, []);

  const saveConsent = (mode: 'accepted_all' | 'essential_only' | 'custom', perf: boolean, pers: boolean) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('cookie_consent', mode);
      const prefs = {
        essential: true,
        performance: perf,
        personalized: pers,
        updatedAt: new Date().toISOString(),
      };
      localStorage.setItem('cookie_preferences', JSON.stringify(prefs));
      persistConsentCookie(mode);
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <>
      <style>{`
        .az-cc-aside{position:fixed;bottom:22px;right:22px;z-index:999999;width:392px;max-width:calc(100vw - 28px);background:rgba(255,255,255,0.97);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);color:#1b1233;padding:18px 20px 18px;border-radius:22px;border:1px solid rgba(88,29,181,0.14);box-shadow:0 24px 60px -16px rgba(27,18,51,0.24),0 4px 14px -4px rgba(67,15,122,0.08);font-family:'Plus Jakarta Sans',system-ui,-apple-system,sans-serif;box-sizing:border-box;animation:azCcSlideUp .3s cubic-bezier(0.16,1,0.3,1) both}
        @keyframes azCcSlideUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
        @media(max-width:640px){.az-cc-aside{left:14px;right:14px;bottom:74px;width:auto;max-width:none;padding:16px;border-radius:20px}}
        .az-cc-top{display:flex;align-items:flex-start;gap:12px}
        .az-cc-icon{width:38px;height:38px;border-radius:12px;background:#f5efff;border:1px solid rgba(88,29,181,0.12);display:flex;align-items:center;justify-content:center;flex-shrink:0;color:#581db5}
        .az-cc-title{font-size:14.5px;font-weight:800;letter-spacing:-0.02em;color:#1b1233;margin:0;line-height:1.25}
        .az-cc-desc{font-size:12.5px;color:#5b5372;margin:5px 0 0;line-height:1.5;font-weight:500}
        .az-cc-desc a{color:#581db5;font-weight:700;text-decoration:none}
        .az-cc-desc a:hover{text-decoration:underline}
        .az-cc-close{color:#948ca8;padding:4px;border-radius:999px;cursor:pointer;background:transparent;border:none;flex-shrink:0;margin:-2px -4px 0 0;transition:background-color .15s,color .15s}
        .az-cc-close:hover{color:#1b1233;background:#f4effa}
        .az-cc-prefs{margin-top:12px;padding:12px;border-radius:14px;background:#faf8fd;border:1px solid #ece4f8;display:flex;flex-direction:column;gap:10px}
        .az-cc-pref-row{display:flex;align-items:center;justify-content:space-between;gap:12px}
        .az-cc-pref-row + .az-cc-pref-row{padding-top:9px;border-top:1px solid #ece4f8}
        .az-cc-pref-title{font-size:12px;font-weight:700;color:#1b1233;display:flex;align-items:center;gap:6px;flex-wrap:wrap}
        .az-cc-always{font-size:10px;padding:1px 7px;border-radius:999px;font-weight:700;background:#e2f7ee;color:#008f5a}
        .az-cc-pref-sub{font-size:11px;color:#675f80;margin:2px 0 0;line-height:1.38}
        .az-cc-toggle{width:38px;height:22px;border-radius:9999px;display:flex;align-items:center;padding:0 3px;border:none;cursor:pointer;flex-shrink:0;transition:background-color .18s ease}
        .az-cc-knob{width:16px;height:16px;border-radius:9999px;background:#ffffff;box-shadow:0 1px 3px rgba(0,0,0,0.2)}
        .az-cc-actions{margin-top:14px;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
        .az-cc-manage{font-size:12px;font-weight:700;color:#581db5;background:transparent;border:none;padding:4px 0;cursor:pointer;display:inline-flex;align-items:center;gap:4px}
        .az-cc-manage:hover{text-decoration:underline}
        .az-cc-btn-group{display:flex;align-items:center;gap:8px;margin-left:auto}
        .az-cc-btn-sec{padding:8px 14px;font-size:12px;font-weight:700;color:#430f7a;background:#f5efff;border:1px solid #e2d5f7;border-radius:999px;cursor:pointer;transition:background-color .15s,border-color .15s}
        .az-cc-btn-sec:hover{background:#ece1fd;border-color:#d0bbf3}
        .az-cc-btn-pri{padding:8px 18px;font-size:12px;font-weight:700;color:#ffffff;background:linear-gradient(135deg,#430f7a 0%,#581db5 100%);border:none;border-radius:999px;cursor:pointer;box-shadow:0 8px 18px -6px rgba(88,29,181,0.45);transition:transform .15s,filter .15s}
        .az-cc-btn-pri:hover{filter:brightness(1.06);transform:translateY(-1px)}
      `}</style>

      <aside aria-label="Cookie Preferences" role="dialog" className="az-cc-aside">
        <div className="az-cc-top">
          <div className="az-cc-icon" aria-hidden="true">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5" />
              <path d="M8.5 8.5v.01" />
              <path d="M16 15.5v.01" />
              <path d="M12 12v.01" />
              <path d="M11 17v.01" />
              <path d="M7 14v.01" />
            </svg>
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <h3 className="az-cc-title">Cookie &amp; Privacy Preferences</h3>
            <p className="az-cc-desc">
              AbroadZen uses essential cookies for secure login and milestone tracking, plus optional cookies to remember your country filters. See our{' '}
              <a href="/privacy">Privacy Policy</a>.
            </p>
          </div>

          <button
            type="button"
            onClick={() => saveConsent('essential_only', false, false)}
            aria-label="Close cookie preferences"
            className="az-cc-close"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </div>

        {showPreferences && (
          <div className="az-cc-prefs">
            <div className="az-cc-pref-row">
              <div style={{ flex: 1 }}>
                <div className="az-cc-pref-title">
                  <span>Strictly Necessary</span>
                  <span className="az-cc-always">Always active</span>
                </div>
                <p className="az-cc-pref-sub">Session authentication, security checks, and booking state.</p>
              </div>
              <div className="az-cc-toggle" style={{ background: '#00b070', justifyContent: 'flex-end', opacity: 0.9, cursor: 'not-allowed' }}>
                <div className="az-cc-knob" />
              </div>
            </div>

            <div className="az-cc-pref-row">
              <div style={{ flex: 1 }}>
                <div className="az-cc-pref-title">Preferences &amp; Filters</div>
                <p className="az-cc-pref-sub">Saves your destination country and visa search selections.</p>
              </div>
              <button
                type="button"
                aria-pressed={performanceCookies}
                onClick={() => setPerformanceCookies((v) => !v)}
                className="az-cc-toggle"
                style={{
                  background: performanceCookies ? '#581db5' : '#cbd5e1',
                  justifyContent: performanceCookies ? 'flex-end' : 'flex-start',
                }}
              >
                <div className="az-cc-knob" />
              </button>
            </div>

            <div className="az-cc-pref-row">
              <div style={{ flex: 1 }}>
                <div className="az-cc-pref-title">Relevant Recommendations</div>
                <p className="az-cc-pref-sub">Improves expert matching and destination guides.</p>
              </div>
              <button
                type="button"
                aria-pressed={personalizedCookies}
                onClick={() => setPersonalizedCookies((v) => !v)}
                className="az-cc-toggle"
                style={{
                  background: personalizedCookies ? '#581db5' : '#cbd5e1',
                  justifyContent: personalizedCookies ? 'flex-end' : 'flex-start',
                }}
              >
                <div className="az-cc-knob" />
              </button>
            </div>
          </div>
        )}

        <div className="az-cc-actions">
          <button
            type="button"
            onClick={() => setShowPreferences((v) => !v)}
            className="az-cc-manage"
          >
            <span>{showPreferences ? 'Hide options' : 'Manage settings'}</span>
          </button>

          <div className="az-cc-btn-group">
            {showPreferences ? (
              <button
                type="button"
                onClick={() => saveConsent('custom', performanceCookies, personalizedCookies)}
                className="az-cc-btn-sec"
              >
                Save choices
              </button>
            ) : (
              <button
                type="button"
                onClick={() => saveConsent('essential_only', false, false)}
                className="az-cc-btn-sec"
              >
                Reject Non-Essential
              </button>
            )}
            <button
              type="button"
              onClick={() => saveConsent('accepted_all', true, true)}
              className="az-cc-btn-pri"
            >
              Accept all
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
