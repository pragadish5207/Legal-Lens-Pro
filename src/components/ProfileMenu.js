import React, { useState, useEffect, useRef } from 'react';

const ADMIN_EMAIL = 'pragadishwar5207@gmail.com';

const decodeJwtPayload = (token) => {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(json);
  } catch {
    return null;
  }
};

const ProfileMenu = ({
  authUser,
  onSignIn,
  onSignOut,
  rateLimit,
  savedContracts = [],
  savedLimit = 15,
  onViewContract,
  onDeleteContract,
  isOpen: controlledOpen,
  onToggle,
}) => {
  const [internalOpen, setInternalOpen] = useState(false);
  const isOpen = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const setIsOpen = (val) => {
    const next = typeof val === 'function' ? val(isOpen) : val;
    if (onToggle) onToggle(next);
    else setInternalOpen(next);
  };
  const [gsiReady, setGsiReady] = useState(false);
  const [clientId, setClientId] = useState(
    () =>
      process.env.REACT_APP_GOOGLE_CLIENT_ID ||
      process.env.VITE_GOOGLE_CLIENT_ID ||
      ''
  );
  const [configLoaded, setConfigLoaded] = useState(Boolean(clientId));
  const containerRef = useRef(null);
  const buttonRef = useRef(null);
  const initializedRef = useRef(false);

  useEffect(() => {
    if (clientId) return undefined;
    let cancelled = false;
    fetch('/api/config')
      .then((r) => (r.ok ? r.json() : {}))
      .then((data) => {
        if (!cancelled) {
          if (data?.googleClientId) setClientId(data.googleClientId);
          setConfigLoaded(true);
        }
      })
      .catch(() => {
        if (!cancelled) setConfigLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, [clientId]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !clientId || authUser) return undefined;

    const tryInitAndRender = () => {
      if (!window.google?.accounts?.id || !buttonRef.current) return false;
      if (!initializedRef.current) {
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: (response) => {
            if (!response?.credential) return;
            const payload = decodeJwtPayload(response.credential);
            if (!payload?.email) return;
            onSignIn({
              email: payload.email.toLowerCase(),
              name: payload.name || payload.email,
              sub: payload.sub,
              idToken: response.credential,
            });
          },
          auto_select: false,
          cancel_on_tap_outside: true,
        });
        initializedRef.current = true;
      }
      buttonRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(buttonRef.current, {
        theme: 'filled_black',
        size: 'large',
        shape: 'pill',
        text: 'signin_with',
        width: 260,
      });
      setGsiReady(true);
      return true;
    };

    if (!tryInitAndRender()) {
      const timer = setInterval(() => {
        if (tryInitAndRender()) clearInterval(timer);
      }, 300);
      return () => clearInterval(timer);
    }
    return undefined;
  }, [isOpen, clientId, authUser, onSignIn]);

  const isAdmin =
    rateLimit?.tier === 'admin' ||
    (authUser?.email && authUser.email.toLowerCase() === ADMIN_EMAIL);

  let tierText = 'Guest: 2/2 hr · 10/10 day';
  if (isAdmin) {
    tierText = 'Admin: Unlimited';
  } else if (rateLimit?.tier === 'signed-in' || authUser) {
    const hr = rateLimit?.remaining?.hourly ?? 10;
    const day = rateLimit?.remaining?.daily ?? 50;
    tierText = `Signed in: ${hr}/10 hr · ${day}/50 day`;
  } else if (rateLimit?.tier === 'guest') {
    const hr = rateLimit?.remaining?.hourly ?? 2;
    const day = rateLimit?.remaining?.daily ?? 10;
    tierText = `Guest: ${hr}/2 hr · ${day}/10 day`;
  }

  return (
    <div
      ref={containerRef}
      style={{
        position: 'fixed',
        top: '20px',
        right: '20px',
        zIndex: 2000,
      }}
    >
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label="Open Profile Menu"
        style={{
          backgroundColor: '#1e293b',
          color: '#e2e8f0',
          border: '1px solid #475569',
          borderRadius: '999px',
          padding: '8px 16px',
          cursor: 'pointer',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.35)',
          fontWeight: 'bold',
          fontSize: '13px',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
        }}
      >
        <span>👤</span>
        <span>Profile</span>
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-label="User Profile"
          style={{
            position: 'absolute',
            top: '46px',
            right: 0,
            width: 'min(320px, calc(100vw - 32px))',
            backgroundColor: '#111827',
            border: '1px solid #334155',
            borderRadius: '14px',
            padding: '16px',
            boxShadow: '0 16px 40px rgba(0, 0, 0, 0.65)',
            color: '#e2e8f0',
            textAlign: 'left',
            zIndex: 2001,
          }}
        >
          {/* Account Info */}
          <div style={{ marginBottom: '12px', borderBottom: '1px solid #1f2937', paddingBottom: '10px' }}>
            <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#f8fafc' }}>
              {authUser ? authUser.name || authUser.email : 'Guest User'}
            </div>
            {authUser && (
              <div style={{ fontSize: '11.5px', color: '#94a3b8', marginTop: '2px' }}>
                {authUser.email}
              </div>
            )}
          </div>

          {/* Quota / Tier Badge */}
          <div style={{ marginBottom: '12px' }}>
            <span
              style={{
                display: 'inline-block',
                padding: '4px 10px',
                borderRadius: '999px',
                fontSize: '11.5px',
                fontWeight: 'bold',
                backgroundColor: isAdmin ? 'rgba(16, 185, 129, 0.14)' : 'rgba(59, 130, 246, 0.14)',
                color: isAdmin ? '#34d399' : '#93c5fd',
                border: `1px solid ${isAdmin ? '#059669' : '#3b82f6'}`,
              }}
            >
              {tierText}
            </span>
          </div>

          {/* Auth Action */}
          <div style={{ marginBottom: '14px' }}>
            {authUser ? (
              <button
                type="button"
                onClick={() => {
                  if (window.google?.accounts?.id) {
                    window.google.accounts.id.disableAutoSelect();
                  }
                  onSignOut();
                }}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  borderRadius: '8px',
                  border: '1px solid #475569',
                  backgroundColor: '#1e293b',
                  color: '#f8fafc',
                  fontSize: '12.5px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                }}
              >
                Sign out
              </button>
            ) : !configLoaded ? (
              <div style={{ fontSize: '11.5px', color: '#94a3b8', textAlign: 'center', padding: '6px 8px' }}>
                Loading Google Sign-In...
              </div>
            ) : !clientId ? (
              <div style={{ fontSize: '11.5px', color: '#94a3b8', padding: '6px 8px', borderRadius: '8px', backgroundColor: '#1e293b', border: '1px solid #334155' }}>
                Google Sign-In unavailable (Client ID not configured).
              </div>
            ) : (
              <div>
                <div ref={buttonRef} style={{ minHeight: '40px', display: 'flex', justifyContent: 'center' }} />
                {!gsiReady && (
                  <div style={{ fontSize: '11.5px', color: '#94a3b8', textAlign: 'center', marginTop: '4px' }}>
                    Loading Google Sign-In...
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Saved Contracts (localStorage) */}
          <div style={{ borderTop: '1px solid #1f2937', paddingTop: '10px' }}>
            {(() => {
              const visibleSavedContracts = authUser ? savedContracts : [];
              return (
                <>
                  <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#93c5fd', marginBottom: '8px' }}>
                    {authUser
                      ? `📁 Saved Contracts (${visibleSavedContracts.length}/${savedLimit})`
                      : '📁 Saved Contracts'}
                  </div>
                  {!authUser ? (
                    <div style={{ fontSize: '12px', color: '#94a3b8' }}>
                      Sign in with Google to view and save contracts locally.
                    </div>
                  ) : visibleSavedContracts.length === 0 ? (
                    <div style={{ fontSize: '12px', color: '#94a3b8' }}>
                      No saved contracts yet
                    </div>
                  ) : (
                    <div style={{ maxHeight: '150px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {visibleSavedContracts.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '6px 8px',
                      borderRadius: '8px',
                      backgroundColor: '#1e293b',
                      fontSize: '11.5px',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onViewContract(item);
                        setIsOpen(false);
                      }}
                      style={{
                        flex: 1,
                        textAlign: 'left',
                        background: 'transparent',
                        border: 'none',
                        color: '#e2e8f0',
                        cursor: 'pointer',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        padding: 0,
                      }}
                      title={item.title}
                    >
                      {item.title} ({item.riskScore ?? 'N/A'}/10)
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteContract(item.id)}
                      aria-label="Delete saved contract"
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: '#f87171',
                        cursor: 'pointer',
                        fontSize: '12px',
                        padding: '0 4px',
                      }}
                    >
                      ✕
                    </button>
                  </div>
                ))}
                    </div>
                  )}
                </>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileMenu;
