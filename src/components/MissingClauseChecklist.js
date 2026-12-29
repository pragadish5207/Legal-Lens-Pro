import React from 'react';
import { themes } from '../constants';

const CHECKLIST_ITEMS = [
  {
    id: 'lockin',
    label: 'Lock-in Period & Exit Terms',
    regex: /lock-?in|exit\s+clause|minimum\s+tenure/i,
    note: 'Prevents unfair penalties if you need to exit early.',
  },
  {
    id: 'notice',
    label: 'Mutual Notice Period',
    regex: /notice\s+period|termination\s+notice|\d+\s+days?\s+notice/i,
    note: 'Ensures both parties have fair advance termination notice.',
  },
  {
    id: 'deposit',
    label: 'Security Deposit Refund Timeline',
    regex: /security\s+deposit|deposit\s+refund|refund\s+policy|refund/i,
    note: 'Specifies exact days and conditions for deposit return.',
  },
  {
    id: 'arbitration',
    label: 'Arbitration Seat & Jurisdiction',
    regex: /arbitration|seat\s+of|jurisdiction|indian\s+contract\s+act/i,
    note: 'Clarifies dispute resolution venue and governing Indian law.',
  },
  {
    id: 'dpdp',
    label: 'DPDP Act 2023 Data Retention',
    regex: /dpdp|data\s+protection|data\s+retention|privacy/i,
    note: 'Protects personal data under India’s Digital Personal Data Protection Act.',
  },
];

const MissingClauseChecklist = ({ analysis, cyberMode }) => {
  if (!analysis) return null;

  return (
    <div
      style={{
        marginTop: '20px',
        marginBottom: '20px',
        padding: '16px',
        borderRadius: '10px',
        border: cyberMode ? `1px solid ${themes.cyber.secondary}` : '1px solid #d0d7de',
        backgroundColor: cyberMode ? 'rgba(255,255,255,0.04)' : '#f8f9fa',
        textAlign: 'left',
      }}
    >
      <h4 style={{ margin: '0 0 12px 0', color: cyberMode ? themes.cyber.secondary : '#0f3c78' }}>
        🇮🇳 INDIAN AGREEMENT SAFEGUARD CHECKLIST
      </h4>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' }}>
        {CHECKLIST_ITEMS.map((item) => {
          const found = item.regex.test(analysis);
          return (
            <div
              key={item.id}
              style={{
                padding: '10px 12px',
                borderRadius: '8px',
                borderLeft: `4px solid ${found ? '#28a745' : '#ffaa00'}`,
                backgroundColor: cyberMode ? 'rgba(0,0,0,0.35)' : '#fff',
                borderTop: '1px solid rgba(128,128,128,0.2)',
                borderRight: '1px solid rgba(128,128,128,0.2)',
                borderBottom: '1px solid rgba(128,128,128,0.2)',
              }}
            >
              <div style={{ fontSize: '13px', fontWeight: 'bold', color: found ? '#28a745' : '#d97706' }}>
                {found ? '✅ Mentioned' : '⚠️ Missing / Review'}: {item.label}
              </div>
              <div style={{ fontSize: '11.5px', opacity: 0.8, marginTop: '4px' }}>
                {item.note}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MissingClauseChecklist;
