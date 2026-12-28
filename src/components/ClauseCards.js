import React, { useState } from 'react';

const SEVERITY_STYLES = {
  high: {
    border: '#ff4444',
    bg: 'rgba(255, 68, 68, 0.1)',
    badgeBg: '#ff4444',
    badgeText: '#fff',
    label: '🔴 HIGH RISK',
  },
  caution: {
    border: '#ffaa00',
    bg: 'rgba(255, 170, 0, 0.1)',
    badgeBg: '#ffaa00',
    badgeText: '#111',
    label: '🟠 CAUTION',
  },
  safe: {
    border: '#28a745',
    bg: 'rgba(40, 167, 69, 0.1)',
    badgeBg: '#28a745',
    badgeText: '#fff',
    label: '🟢 SAFE / STANDARD',
  },
};

const ClauseCards = ({ clauses, cyberMode }) => {
  const [copiedIndex, setCopiedIndex] = useState(null);

  if (!clauses || clauses.length === 0) return null;

  const handleCopySafer = (text, idx) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div style={{ marginTop: '20px', marginBottom: '20px' }}>
      <h4 style={{ marginBottom: '12px', color: cyberMode ? '#00ffff' : '#222' }}>
        🧩 CLAUSE-BY-CLAUSE BREAKDOWN ({clauses.length})
      </h4>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {clauses.map((item, idx) => {
          const style = SEVERITY_STYLES[item.severity] || SEVERITY_STYLES.caution;
          return (
            <div
              key={idx}
              style={{
                borderLeft: `5px solid ${style.border}`,
                borderTop: `1px solid ${style.border}`,
                borderRight: `1px solid ${style.border}`,
                borderBottom: `1px solid ${style.border}`,
                backgroundColor: style.bg,
                borderRadius: '10px',
                padding: '15px',
                textAlign: 'left',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
                <span
                  style={{
                    backgroundColor: style.badgeBg,
                    color: style.badgeText,
                    padding: '4px 10px',
                    borderRadius: '12px',
                    fontSize: '12px',
                    fontWeight: 'bold',
                  }}
                >
                  {style.label} — {item.riskType}
                </span>
                <button
                  onClick={() => handleCopySafer(item.saferClause, idx)}
                  style={{
                    backgroundColor: copiedIndex === idx ? '#28a745' : '#222',
                    color: '#fff',
                    border: '1px solid #555',
                    borderRadius: '6px',
                    padding: '5px 10px',
                    fontSize: '12px',
                    cursor: 'pointer',
                  }}
                >
                  {copiedIndex === idx ? '✅ Copied!' : '📋 Copy Safer Clause'}
                </button>
              </div>

              <blockquote
                style={{
                  margin: '0 0 10px 0',
                  padding: '8px 12px',
                  backgroundColor: cyberMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)',
                  borderRadius: '6px',
                  fontStyle: 'italic',
                  fontSize: '14px',
                  color: cyberMode ? '#f0f0f0' : '#222',
                }}
              >
                "{item.clause}"
              </blockquote>

              {item.explanation && (
                <p style={{ margin: '0 0 6px 0', fontSize: '13px', opacity: 0.9 }}>
                  <strong>Why it matters:</strong> {item.explanation}
                </p>
              )}

              <p style={{ margin: 0, fontSize: '13px', color: cyberMode ? '#80dfff' : '#0056b3' }}>
                <strong>⚖️ Indian Contract Act / DPDP Act Note:</strong> {item.legalNote}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ClauseCards;
