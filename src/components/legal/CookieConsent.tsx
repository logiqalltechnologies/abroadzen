// src/components/legal/CookieConsent.tsx
import React, { useState, useEffect } from 'react';

export function CookieConsent() {
  const [visible, setVisible] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);
  const [performanceCookies, setPerformanceCookies] = useState(true);
  const [personalizedCookies, setPersonalizedCookies] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const path = window.location.pathname;
      const isAuthRoute = /^\/(login|signup|register|forgot-password|reset-password)(\/|$)/i.test(path);
      if (isAuthRoute) return;

      const consent = localStorage.getItem('cookie_consent');
      if (!consent) {
        // Small delay for natural entrance after page loads
        const timer = setTimeout(() => setVisible(true), 600);
        return () => clearTimeout(timer);
      }
    }
  }, []);

  const handleAcceptAll = () => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('cookie_consent', 'accepted_all');
      localStorage.setItem(
        'cookie_preferences',
        JSON.stringify({
          essential: true,
          performance: true,
          personalized: true,
          date: new Date().toISOString(),
        })
      );
    }
    setVisible(false);
  };

  const handleRejectNonEssential = () => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('cookie_consent', 'essential_only');
      localStorage.setItem(
        'cookie_preferences',
        JSON.stringify({
          essential: true,
          performance: false,
          personalized: false,
          date: new Date().toISOString(),
        })
      );
    }
    setVisible(false);
  };

  const handleSaveCustom = () => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('cookie_consent', 'custom');
      localStorage.setItem(
        'cookie_preferences',
        JSON.stringify({
          essential: true,
          performance: performanceCookies,
          personalized: personalizedCookies,
          date: new Date().toISOString(),
        })
      );
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <>
      <style>{`
        .az-cc-aside{position:fixed;bottom:24px;right:24px;z-index:999999;max-width:430px;width:calc(100vw - 32px);background:#ffffff;color:#0f172a;padding:20px;border-radius:16px;border:1px solid rgba(226,232,240,0.92);box-shadow:0 24px 55px -12px rgba(27,18,51,0.22),0 0 1px 1px rgba(27,18,51,0.06);font-family:'Plus Jakarta Sans',system-ui,-apple-system,sans-serif;box-sizing:border-box;animation:azCcFadeIn .28s ease-out both}
        @keyframes azCcFadeIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
        @media(max-width:640px){.az-cc-aside{left:16px;right:16px;bottom:76px;width:auto;padding:16px}}
        .az-cc-top{display:flex;align-items:flex-start;gap:14px}
        .az-cc-shield-box{position:relative;width:40px;height:40px;border-radius:12px;background:linear-gradient(135deg,rgba(55,12,99,0.10),rgba(55,12,99,0.05) 55%,rgba(0,176,112,0.10));border:1px solid rgba(55,12,99,0.15);display:flex;align-items:center;justify-content:center;flex-shrink:0}
        .az-cc-shield-box svg{width:20px;height:20px;color:#370c63}
        .az-cc-ping-wrap{position:absolute;top:-4px;right:-4px;width:10px;height:10px;display:flex}
        .az-cc-ping{position:absolute;inset:0;border-radius:9999px;background:#34d399;opacity:0.75;animation:azCcPing 1.4s cubic-bezier(0,0,0.2,1) infinite}
        .az-cc-ping-dot{position:relative;width:10px;height:10px;border-radius:9999px;background:#10b981}
        @keyframes azCcPing{75%,100%{transform:scale(2);opacity:0}}
        .az-cc-head{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
        .az-cc-title{font-size:13px;font-weight:800;text-transform:uppercase;letter-spacing:0.04em;color:#0f172a;margin:0}
        .az-cc-badge{display:inline-flex;align-items:center;gap:5px;padding:2px 8px;border-radius:9999px;font-size:10px;font-weight:700;background:#ecfdf5;color:#047857;border:1px solid rgba(167,243,208,0.8)}
        .az-cc-badge-dot{width:6px;height:6px;border-radius:9999px;background:#10b981}
        .az-cc-desc{font-size:12px;color:#475569;margin-top:6px;line-height:1.55}
        .az-cc-close{color:#94a3b8;padding:4px;border-radius:8px;cursor:pointer;background:transparent;border:none;flex-shrink:0;margin:-4px -4px 0 0;transition:background-color .15s,color .15s}
        .az-cc-close:hover{color:#334155;background:#f1f5f9}
        .az-cc-close svg{width:16px;height:16px;display:block}
        .az-cc-prefs{margin-top:14px;padding:12px;border-radius:12px;background:rgba(248,250,252,0.9);border:1px solid #e2e8f0;display:flex;flex-direction:column;gap:10px}
        .az-cc-pref-row{display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:12px}
        .az-cc-pref-row + .az-cc-pref-row{padding-top:8px;border-top:1px solid rgba(226,232,240,0.7)}
        .az-cc-pref-title{font-weight:700;color:#1e293b;display:flex;align-items:center;gap:6px;flex-wrap:wrap}
        .az-cc-always{font-size:9px;text-transform:uppercase;padding:1px 6px;border-radius:4px;font-weight:800;background:#e2e8f0;color:#334155}
        .az-cc-pref-sub{font-size:11px;color:#64748b;margin-top:2px;line-height:1.4}
        .az-cc-toggle{width:36px;height:20px;border-radius:9999px;display:flex;align-items:center;padding:0 3px;border:none;cursor:pointer;flex-shrink:0;transition:background-color .15s}
        .az-cc-knob{width:14px;height:14px;border-radius:9999px;background:#ffffff;box-shadow:0 1px 2px rgba(0,0,0,0.18)}
        .az-cc-links-row{margin-top:10px;display:flex;align-items:center;justify-content:space-between;font-size:11px;color:#64748b}
        .az-cc-manage-btn{color:#475569;font-weight:600;text-decoration:underline;text-underline-offset:2px;display:inline-flex;align-items:center;gap:4px;cursor:pointer;background:transparent;border:none;padding:0}
        .az-cc-manage-btn:hover{color:#370c63}
        .az-cc-actions{margin-top:14px;padding-top:12px;border-top:1px solid #f1f5f9;display:flex;align-items:center;justify-content:flex-end;gap:8px;flex-wrap:wrap}
        .az-cc-btn-sec{padding:8px 14px;font-size:12px;font-weight:700;color:#475569;background:#f1f5f9;border:1px solid rgba(226,232,240,0.9);border-radius:12px;cursor:pointer;transition:background-color .15s,color .15s}
        .az-cc-btn-sec:hover{background:#e2e8f0;color:#0f172a}
        .az-cc-btn-pri{padding:8px 16px;font-size:12px;font-weight:700;color:#ffffff;background:linear-gradient(90deg,#370c63 0%,#2d0950 50%,#130c3a 100%);border:none;border-radius:12px;cursor:pointer;display:inline-flex;align-items:center;gap:6px;box-shadow:0 6px 16px -4px rgba(55,12,99,0.28);transition:opacity .15s}
        .az-cc-btn-pri:hover{opacity:0.94}
        .az-cc-foot{margin-top:10px;padding-top:8px;border-top:1px solid rgba(241,245,249,0.9);display:flex;align-items:center;justify-content:space-between;font-size:10px;color:#475569;font-weight:500}
      `}</style>
      <aside aria-label="Cookie & Privacy Consent" className="az-cc-aside">
        <div className="az-cc-top">
          <div className="az-cc-shield-box">
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            <span className="az-cc-ping-wrap">
              <span className="az-cc-ping"></span>
              <span className="az-cc-ping-dot"></span>
            </span>
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="az-cc-head">
              <h3 className="az-cc-title">Privacy &amp; Security</h3>
              <span className="az-cc-badge">
                <span className="az-cc-badge-dot"></span>
                DPDP / GDPR
              </span>
            </div>
            <p className="az-cc-desc">
              Abroad Zen uses essential technical cookies for authenticated logins, bank-grade escrow milestone verification, and fraud prevention under India&apos;s DPDP Act &amp; EU GDPR.
            </p>
          </div>

          <button
            type="button"
            onClick={handleRejectNonEssential}
            aria-label="Dismiss cookie notice"
            className="az-cc-close"
          >
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.4" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {showPreferences && (
          <div className="az-cc-prefs">
            <div className="az-cc-pref-row">
              <div style={{ flex: 1 }}>
                <div className="az-cc-pref-title">
                  <span>Essential &amp; Escrow Security</span>
                  <span className="az-cc-always">Always Active</span>
                </div>
                <p className="az-cc-pref-sub">Required for user sessions, CSRF safety, and authorised payment partner holds.</p>
              </div>
              <div className="az-cc-toggle" style={{ background: '#10b981', justifyContent: 'flex-end', opacity: 0.9, cursor: 'not-allowed' }}>
                <div className="az-cc-knob"></div>
              </div>
            </div>

            <div className="az-cc-pref-row">
              <div style={{ flex: 1 }}>
                <div className="az-cc-pref-title">Performance &amp; Fast Search</div>
                <p className="az-cc-pref-sub">Remembers your destination filters and speeds up route caching.</p>
              </div>
              <button
                type="button"
                onClick={() => setPerformanceCookies(!performanceCookies)}
                className="az-cc-toggle"
                style={{
                  background: performanceCookies ? '#370c63' : '#cbd5e1',
                  justifyContent: performanceCookies ? 'flex-end' : 'flex-start'
                }}
              >
                <div className="az-cc-knob"></div>
              </button>
            </div>

            <div className="az-cc-pref-row">
              <div style={{ flex: 1 }}>
                <div className="az-cc-pref-title">Personalized Visa Recommendations</div>
                <p className="az-cc-pref-sub">Tailors suggested consultants and tour alerts for your citizenship.</p>
              </div>
              <button
                type="button"
                onClick={() => setPersonalizedCookies(!personalizedCookies)}
                className="az-cc-toggle"
                style={{
                  background: personalizedCookies ? '#370c63' : '#cbd5e1',
                  justifyContent: personalizedCookies ? 'flex-end' : 'flex-start'
                }}
              >
                <div className="az-cc-knob"></div>
              </button>
            </div>
          </div>
        )}

        <div className="az-cc-links-row">
          <button
            type="button"
            onClick={() => setShowPreferences(!showPreferences)}
            className="az-cc-manage-btn"
          >
            <span>{showPreferences ? 'Hide Preferences' : 'Manage Preferences'}</span>
            <svg width="12" height="12" style={{ transform: showPreferences ? 'rotate(180deg)' : 'none', transition: 'transform .15s' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#94a3b8' }}>
            <a href="/privacy" style={{ color: 'inherit', textDecoration: 'underline', textUnderlineOffset: '2px' }}>Privacy</a>
            <span>•</span>
            <a href="/terms" style={{ color: 'inherit', textDecoration: 'underline', textUnderlineOffset: '2px' }}>Terms</a>
          </span>
        </div>

        <div className="az-cc-actions">
          {showPreferences ? (
            <>
              <button type="button" onClick={handleSaveCustom} className="az-cc-btn-sec">
                Save Preferences
              </button>
              <button type="button" onClick={handleAcceptAll} className="az-cc-btn-pri">
                Accept All
              </button>
            </>
          ) : (
            <>
              <button type="button" onClick={handleRejectNonEssential} className="az-cc-btn-sec">
                Reject Non-Essential
              </button>
              <button type="button" onClick={handleAcceptAll} className="az-cc-btn-pri">
                <svg width="14" height="14" style={{ color: '#34d399' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                </svg>
                <span>Accept All</span>
              </button>
            </>
          )}
        </div>

        <div className="az-cc-foot">
          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <svg width="12" height="12" style={{ color: '#047857' }} fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            256-bit SSL &amp; Escrow Protection
          </span>
          <span>No ad-broker tracking</span>
        </div>
      </aside>
    </>
  );
}
