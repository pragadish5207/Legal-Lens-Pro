import React, { useEffect, useRef } from 'react';
import { themes } from '../constants';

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

const GoogleAuthBar = ({ authUser, onSignIn, onSignOut, rateLimit, cyberMode }) => {
  const buttonRef = useRef(null);
  const initializedRef = useRef(false);
  const clientId =
    process.env.REACT_APP_GOOGLE_CLIENT_ID ||
    process.env.VITE_GOOGLE_CLIENT_ID ||
    '';

  useEffect(() => {
    if (!clientId || authUser) return undefined;

    const tryInit = () => {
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
        theme: cyberMode ? 'filled_black' : 'outline',
        size: 'medium',
        shape: 'pill',
        text: 'signin_with',
      });
      return true;
    };

    if (!tryInit()) {
      const timer = setInterval(() => {
        if (tryInit()) clearInterval(timer);
      }, 400);
      return () => clearInterval(timer);
    }
    return undefined;
  }, [clientId, authUser, cyberMode, onSignIn]);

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

  const accent = cyberMode ? themes.cyber.secondary : '#38bdf8';

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: '10px',
        flexWrap: 'wrap',
        marginBottom: '18px',
      }}
    >
      <span
        style={{
          padding: '5px 12px',
          borderRadius: '999px',
          fontSize: '12px',
          fontWeight: 'bold',
          backgroundColor: isAdmin
            ? 'rgba(16, 185, 129, 0.16)'
            : 'rgba(56, 189, 248, 0.14)',
          color: isAdmin ? '#10b981' : accent,
          border: `1px solid ${isAdmin ? '#10b981' : accent}`,
        }}
      >
        {tierText}
      </span>

      {authUser ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '12px', color: '#cbd5e1' }}>
            {authUser.email}
          </span>
          <button
            type="button"
            onClick={() => {
              if (window.google?.accounts?.id) {
                window.google.accounts.id.disableAutoSelect();
              }
              onSignOut();
            }}
            style={{
              padding: '5px 12px',
              borderRadius: '999px',
              border: '1px solid #64748b',
              backgroundColor: 'rgba(255,255,255,0.06)',
              color: '#f8fafc',
              fontSize: '12px',
              cursor: 'pointer',
            }}
          >
            Sign out
          </button>
        </div>
      ) : (
        clientId && <div ref={buttonRef} />
      )}
    </div>
  );
};

export default GoogleAuthBar;
