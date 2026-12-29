import React, { useState, useEffect, useRef } from 'react';
import { themes } from '../constants';

const AUDIT_STAGES = [
  {
    step: '01',
    title: 'Document Intake',
    subtitle: 'PDF, Image, or Pasted Text',
    detail: 'Ephemeral, DPDP-aligned intake with zero database storage.',
    badge: '📄 Intake',
  },
  {
    step: '02',
    title: 'Clause Risk Detection',
    subtitle: 'Indian Contract Act & DPDP',
    detail: 'Flags Section 74 penalties, Section 27 non-competes & lock-ins.',
    badge: '🔍 Audit',
  },
  {
    step: '03',
    title: 'Risk-O-Meter Score',
    subtitle: '0–10 Transparent Scoring',
    detail: 'Explicit Failed/Inconclusive states—never fakes a Safe badge.',
    badge: '📊 Score',
  },
  {
    step: '04',
    title: 'Safer Redline Preview',
    subtitle: 'Side-by-Side Diff & PDF',
    detail: 'Compare original vs. safer wording and export branded PDFs.',
    badge: '✅ Redline',
  },
];

const ScrollAuditStage = ({ cyberMode }) => {
  const containerRef = useRef(null);
  const [activeStage, setActiveStage] = useState(0);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (reducedMotion) return undefined;
    const handleScroll = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const progress = Math.min(1, Math.max(0, (vh - rect.top) / (vh + rect.height)));
      const idx = Math.min(AUDIT_STAGES.length - 1, Math.floor(progress * AUDIT_STAGES.length));
      setActiveStage(idx);
      const rx = (0.5 - progress) * 4;
      const ry = (progress - 0.5) * 6;
      setTilt({ rx, ry });
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [reducedMotion]);

  const accent = cyberMode ? themes.cyber.secondary : '#38bdf8';

  return (
    <section
      ref={containerRef}
      aria-label="Interactive Audit Pipeline Showcase"
      style={{
        maxWidth: '980px',
        margin: '0 auto 22px auto',
        padding: '0 16px',
        perspective: '900px',
      }}
    >
      <div
        style={{
          borderRadius: '14px',
          padding: '14px 16px',
          background: cyberMode
            ? 'linear-gradient(135deg, rgba(15, 16, 36, 0.92), rgba(30, 18, 56, 0.85))'
            : 'linear-gradient(135deg, rgba(15, 23, 42, 0.88), rgba(30, 41, 59, 0.85))',
          border: `1px solid ${cyberMode ? accent : 'rgba(56, 189, 248, 0.35)'}`,
          boxShadow: cyberMode ? themes.cyber.glow : '0 10px 28px rgba(0, 0, 0, 0.25)',
          transform: reducedMotion
            ? 'none'
            : `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`,
          transition: 'transform 180ms ease-out',
        }}
      >
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '10px' }}>
          {AUDIT_STAGES.map((stage, idx) => {
            const isActive = idx === activeStage;
            return (
              <button
                key={stage.step}
                type="button"
                onClick={() => setActiveStage(idx)}
                style={{
                  textAlign: 'left',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  border: isActive ? `1.5px solid ${accent}` : '1px solid rgba(255,255,255,0.12)',
                  backgroundColor: isActive ? 'rgba(56, 189, 248, 0.12)' : 'rgba(255,255,255,0.03)',
                  color: '#f8fafc',
                  transform: isActive && !reducedMotion ? 'translateY(-2px)' : 'none',
                  transition: 'all 200ms ease-out',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                  <span style={{ fontSize: '10.5px', fontWeight: 'bold', color: accent }}>
                    STAGE {stage.step}
                  </span>
                  <span style={{ fontSize: '11px', opacity: 0.9 }}>{stage.badge}</span>
                </div>
                <div style={{ fontSize: '13px', fontWeight: 'bold', marginBottom: '2px' }}>
                  {stage.title}
                </div>
                <div style={{ fontSize: '11px', color: '#94a3b8', lineHeight: '1.4' }}>
                  {stage.detail}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default ScrollAuditStage;
