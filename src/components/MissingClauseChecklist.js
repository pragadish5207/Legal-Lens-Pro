import React from 'react';

const CHECKLIST_ITEMS = [
  {
    id: 'lockin',
    label: 'Lock-in Period & Exit Terms',
    positiveRegex: /mutual\s+exit|no\s+lock-?in|early\s+termination\s+allowed/i,
    contradictRegex: /lock-?in|cannot\s+terminate|no\s+early\s+exit|minimum\s+tenure/i,
    note: 'Prevents unfair penalties if you need to exit early.',
  },
  {
    id: 'notice',
    label: 'Mutual Notice Period',
    positiveRegex: /mutual\s+notice|\d+\s+days?\s+(?:written\s+)?notice/i,
    contradictRegex: /terminate\s+immediately\s+without\s+notice|24-?hour\s+termination|unilateral\s+termination/i,
    note: 'Ensures both parties have fair advance termination notice.',
  },
  {
    id: 'deposit',
    label: 'Security Deposit Refund Timeline',
    positiveRegex: /deposit\s+refund\s+within|refunded\s+within\s+\d+\s+days/i,
    contradictRegex: /non-?refundable|forfeit\s+(?:the\s+)?deposit|no\s+refund/i,
    note: 'Specifies exact days and conditions for deposit return.',
  },
  {
    id: 'arbitration',
    label: 'Arbitration Seat & Jurisdiction',
    positiveRegex: /mutual\s+arbitrator|arbitration\s+seat|indian\s+contract\s+act/i,
    contradictRegex: /sole\s+arbitrator\s+appointed\s+by|waive\s+right\s+to\s+court/i,
    note: 'Clarifies fair dispute resolution venue and governing Indian law.',
  },
  {
    id: 'dpdp',
    label: 'DPDP Act 2023 Data Retention',
    positiveRegex: /dpdp|data\s+deletion|retention\s+timeline|purpose\s+limit/i,
    contradictRegex: /perpetual\s+data\s+rights|retain\s+data\s+indefinitely/i,
    waiverRegex: /waiv\w*\s+(?:all\s+|any\s+)?(?:data[- ]protection|dpdp|privacy)|(?:data[- ]protection|dpdp|privacy)\s+waiv\w*|no\s+data\s+protection|without\s+consent\s+for\s+data/i,
    note: 'Protects personal data under India’s Digital Personal Data Protection Act.',
  },
];

const MissingClauseChecklist = ({ analysis }) => {
  if (!analysis) return null;

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '10px',
        marginTop: '10px',
      }}
    >
      {CHECKLIST_ITEMS.map((item) => {
        const isWaived = item.waiverRegex ? item.waiverRegex.test(analysis) : false;
        const isContradicted = !isWaived && item.contradictRegex.test(analysis);
        const isMentioned = !isWaived && !isContradicted && item.positiveRegex.test(analysis);

        let statusLabel = '⚠️ Missing';
        let statusColor = '#f59e0b';
        if (isWaived) {
          statusLabel = '⚠️ Missing / Waived';
          statusColor = '#f59e0b';
        } else if (isContradicted) {
          statusLabel = '❌ Contradicted';
          statusColor = '#ef4444';
        } else if (isMentioned) {
          statusLabel = '✅ Mentioned';
          statusColor = '#10b981';
        }

        return (
          <div
            key={item.id}
            style={{
              padding: '10px 12px',
              borderRadius: '8px',
              borderLeft: `4px solid ${statusColor}`,
              backgroundColor: '#1e293b',
              borderTop: '1px solid #334155',
              borderRight: '1px solid #334155',
              borderBottom: '1px solid #334155',
            }}
          >
            <div style={{ fontSize: '12.5px', fontWeight: 'bold', color: statusColor }}>
              {statusLabel}: {item.label}
            </div>
            <div style={{ fontSize: '11.5px', color: '#94a3b8', marginTop: '4px' }}>
              {item.note}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default MissingClauseChecklist;
