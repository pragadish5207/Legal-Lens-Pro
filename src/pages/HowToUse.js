import React from 'react';
import SeoHead from '../components/SeoHead';

const HowToUse = () => {
  return (
    <div style={styles.container}>
      <SeoHead
        title="How to Use | Legal-Lens Pro AI Contract Scanner"
        description="Step-by-step guide to scanning contracts, enabling Indian Law Mode, redacting sensitive PII, and reading the Risk-O-Meter v4.0."
        path="/how-to-use"
      />
      <div style={styles.card}>
        <h1 className="gradient-text" style={styles.heading}>Master the AI Legal Scan</h1>
        <p style={styles.lead}>
          Follow this step-by-step workflow to audit agreements safely, protect your privacy, and interpret your Risk-O-Meter diagnostic report.
        </p>

        <section style={styles.section}>
          <h2 style={styles.subheading}>01. Redact Sensitive Data Before Scanning</h2>
          <p style={styles.paragraph}>
            In alignment with <strong>DPDP Act 2023</strong> data-minimization principles, remove or mask Aadhaar numbers, PAN details, bank account numbers, and personal signatures before uploading a PDF, image, or pasted text.
          </p>
        </section>

        <section style={styles.section}>
          <h2 style={styles.subheading}>02. Upload or Paste Your Agreement</h2>
          <p style={styles.paragraph}>
            Drop a contract PDF/image into the central scanner zone or paste clauses directly into the text box. Choose your preferred output language and toggle <strong>Indian Law Mode</strong> to benchmark clauses against the <em>Indian Contract Act, 1872</em>, <em>Consumer Protection Act, 2019</em>, and <em>IT Act, 2000</em>.
          </p>
        </section>

        <section style={styles.section}>
          <h2 style={styles.subheading}>03. Read the Risk-O-Meter &amp; Clause Cards</h2>
          <ul style={styles.list}>
            <li><strong>0–3 (SAFE):</strong> Standard terms with balanced protections.</li>
            <li><strong>4–7 (MODERATE):</strong> Ambiguous or one-sided terms that warrant negotiation.</li>
            <li><strong>8–10 (DANGER):</strong> Predatory clauses, hidden penalties, or potentially void terms.</li>
            <li><strong>FAILED / INCONCLUSIVE (N/A):</strong> Shown whenever the AI response is blocked, truncated, or unparseable—Legal-Lens Pro never fakes a Safe score.</li>
          </ul>
        </section>

        <section style={styles.section}>
          <h2 style={styles.subheading}>04. Compare Redlines, Checklist &amp; Export PDF</h2>
          <p style={styles.paragraph}>
            Use <strong>Compare Redline</strong> on flagged clause cards to view side-by-side safer alternatives, check the <strong>Indian Agreement Safeguard Checklist</strong> for missing protections, ask follow-up questions in the floating <strong>Contract Chat</strong>, and export a branded PDF brief via <strong>Save PDF Report</strong>.
          </p>
        </section>

        <section style={styles.section}>
          <h2 style={styles.subheading}>05. Profile, Usage Limits &amp; Saved Contracts</h2>
          <ul style={styles.list}>
            <li><strong>Sign in &amp; Sign out:</strong> Click the top-right <strong>Profile</strong> button to sign in with Google or click <strong>Sign out</strong> to end your session.</li>
            <li><strong>Fair-Use Limits:</strong> Guests receive <strong>2/hr &amp; 10/day</strong>; signed-in users receive <strong>10/hr &amp; 50/day</strong>; Admin accounts have <strong>Unlimited</strong> scans.</li>
            <li><strong>Saved Contracts (X/15):</strong> After a valid scan, signed-in users can click <strong>Save Contract</strong> to store up to <strong>15</strong> analyses locally per account in browser <code>localStorage</code> and reopen them side by side with the contract text.</li>
          </ul>
        </section>
      </div>
    </div>
  );
};

const styles = {
  container: { padding: '40px 20px', maxWidth: '900px', margin: '0 auto', color: '#e2e8f0' },
  card: { backgroundColor: 'rgba(15, 23, 42, 0.85)', borderRadius: '16px', padding: '32px', border: '1px solid #334155' },
  heading: { fontSize: '2.2rem', marginBottom: '12px' },
  lead: { fontSize: '1.05rem', color: '#94a3b8', marginBottom: '28px', lineHeight: '1.6' },
  section: { marginBottom: '24px' },
  subheading: { fontSize: '1.25rem', color: '#38bdf8', marginBottom: '8px' },
  paragraph: { lineHeight: '1.7', color: '#cbd5e1' },
  list: { lineHeight: '1.8', color: '#cbd5e1', paddingLeft: '20px' },
};

export default HowToUse;