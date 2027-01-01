import React, { useState } from 'react';
import RiskGauge from './RiskGauge';
import ClauseCards from './ClauseCards';
import MissingClauseChecklist from './MissingClauseChecklist';
import { parseClauses } from '../utils/clauseParser';
import { themes } from '../constants';

const ReportDisplay = ({
  analysis,
  riskScore,
  modelError,
  loading,
  cyberMode,
  resultsRef,
  handleCopy,
  handleDownload,
  authUser,
  contractText = '',
  viewingSavedScan = null,
  onExitSavedView,
  saveStatus = '',
  savedCount = 0,
  savedLimit = 15,
  isCurrentScanSaved = false,
  onSaveContract,
  onOpenProfile,
}) => {
  const [showSummary, setShowSummary] = useState(false);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px', color: themes.cyber.secondary }}>
        <div className="loading-pulse">🛡️ AUDITOR IS DISSECTING CLAUSES...</div>
        <p style={{ fontSize: '12px', marginTop: '10px', opacity: 0.7 }}>Please wait for the AI diagnostic.</p>
      </div>
    );
  }

  if (!analysis) return null;

  const stripTrailingSections = (text) => {
    if (!text) return '';
    return text
      .split(/\s*(?:(?:#{1,6}\s*)?\b[3-7]\.\s*(?:KEY RISKS|POTENTIAL MISSING|OVERALL ASSESSMENT|USER ACTION|CONFIDENCE LEVEL)|CONFIDENCE LEVEL\s*:)/i)[0]
      .trim();
  };

  const limitSentences = (text, maxSentences = 2) => {
    if (!text) return '';
    const cleaned = stripTrailingSections(text).replace(/\s+/g, ' ').trim();
    const parts = cleaned.match(/[^.!?]+[.!?]*/g) || [cleaned];
    return parts.slice(0, maxSentences).join(' ').trim();
  };

  const extractSection = (text, regex, fallback = '') => {
    const match = text.match(regex);
    if (!match || !match[1]) return fallback;
    const raw = match[1]
      .split('\n')
      .map((l) => l.replace(/^[-*#\s]+/, '').replace(/\*\*/g, '').trim())
      .filter(Boolean)
      .join(' ');
    return stripTrailingSections(raw) || fallback;
  };

  const renderTopExecutiveBlock = (clauses) => {
    const warning = limitSentences(
      extractSection(
        analysis,
        /2\.\s*ONE-LINE WARNING[^\n]*\n+([\s\S]*?)(?=\n\s*(?:#{1,6}\s*)?3\.|$)/i,
        clauses[0]?.explanation || 'Review flagged clauses carefully before signing.'
      ),
      1
    );
    const summary = limitSentences(
      extractSection(
        analysis,
        /1\.\s*SUMMARY[^\n]*\n+([\s\S]*?)(?=\n\s*(?:#{1,6}\s*)?2\.|$)/i,
        'Automated educational risk scan complete.'
      ),
      2
    );

    return (
      <div
        style={{
          padding: '14px 16px',
          borderRadius: '10px',
          backgroundColor: '#1e293b',
          border: '1px solid #334155',
          marginBottom: '16px',
          lineHeight: '1.55',
        }}
      >
        <p style={{ margin: '0 0 8px 0', color: '#fca5a5', fontWeight: 'bold', fontSize: '13.5px' }}>
          🚩 {warning}
        </p>
        <p style={{ margin: 0, color: '#cbd5e1', fontSize: '13px' }}>
          {summary}
        </p>
      </div>
    );
  };

  const renderSummaryView = (clauses) => {
    let riskLabel = 'SAFE';
    if (riskScore > 7) riskLabel = 'DANGER';
    else if (riskScore > 3) riskLabel = 'MODERATE';

    const oneLineWarning = limitSentences(
      extractSection(
        analysis,
        /2\.\s*ONE-LINE WARNING[^\n]*\n+([\s\S]*?)(?=\n\s*(?:#{1,6}\s*)?3\.|$)/i,
        clauses[0]?.explanation || 'Review flagged clauses carefully before signing.'
      ),
      1
    );

    const topIssues = [...clauses]
      .sort((a, b) => (a.severity === 'high' ? -1 : b.severity === 'high' ? 1 : 0))
      .slice(0, 3);

    const nextStep = limitSentences(
      extractSection(
        analysis,
        /6\.\s*USER ACTION SUGGESTION[^\n]*\n+([\s\S]*?)(?=\n\s*(?:#{1,6}\s*)?7\.|$)/i,
        'Negotiate or remove high-risk clauses before signing.'
      ),
      2
    );

    return (
      <div
        style={{
          padding: '16px',
          borderRadius: '10px',
          backgroundColor: '#1e293b',
          border: '1px solid #334155',
          lineHeight: '1.6',
          color: '#e2e8f0',
        }}
      >
        <p style={{ margin: '0 0 8px 0', fontWeight: 'bold' }}>
          🎯 Risk Level: {riskLabel} ({riskScore}/10)
        </p>
        <p style={{ margin: '0 0 8px 0' }}>
          🚩 <strong>Warning:</strong> {oneLineWarning}
        </p>
        <div style={{ margin: '0 0 8px 0' }}>
          <strong>⚠️ Top Issues:</strong>
          <ul style={{ margin: '4px 0 0 18px', padding: 0 }}>
            {topIssues.map((issue, idx) => (
              <li key={idx} style={{ marginBottom: '2px' }}>
                <strong>[{issue.severityLabel}]</strong> {issue.riskType}
              </li>
            ))}
          </ul>
        </div>
        <p style={{ margin: 0 }}>
          ✅ <strong>Next Step:</strong> {nextStep}
        </p>
      </div>
    );
  };

  const missingSafeguards = extractSection(
    analysis,
    /4\.\s*POTENTIAL MISSING SAFEGUARDS[^\n]*\n+([\s\S]*?)(?=\n\s*(?:#{1,6}\s*)?[5-7]\.|$)/i
  );
  const negotiationPoints = extractSection(
    analysis,
    /6\.\s*USER ACTION SUGGESTION[^\n]*\n+([\s\S]*?)(?=\n\s*(?:#{1,6}\s*)?7\.|$)/i
  );

  return (
    <div
      className="result-box"
      ref={resultsRef}
      style={{
        backgroundColor: '#111827',
        border: '1px solid #334155',
        boxShadow: '0 8px 28px rgba(0, 0, 0, 0.35)',
        color: '#e2e8f0',
        borderRadius: '15px',
        padding: '20px',
        marginTop: '20px',
      }}
    >
      {viewingSavedScan && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '8px',
            marginBottom: '14px',
            padding: '10px 14px',
            borderRadius: '10px',
            backgroundColor: '#1e293b',
            border: '1px solid #3b82f6',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span
              style={{
                padding: '3px 9px',
                borderRadius: '999px',
                fontSize: '11px',
                fontWeight: 'bold',
                backgroundColor: 'rgba(59, 130, 246, 0.2)',
                color: '#93c5fd',
                border: '1px solid #3b82f6',
              }}
            >
              Viewing saved scan
            </span>
            {viewingSavedScan.date && (
              <span style={{ fontSize: '12px', color: '#94a3b8' }}>
                {viewingSavedScan.date}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => onExitSavedView && onExitSavedView()}
            style={{
              padding: '5px 12px',
              borderRadius: '6px',
              border: '1px solid #475569',
              backgroundColor: '#0f172a',
              color: '#e2e8f0',
              fontSize: '12px',
              fontWeight: 'bold',
              cursor: 'pointer',
            }}
          >
            ← Back to live scanner
          </button>
        </div>
      )}

      <RiskGauge score={riskScore} cyberMode={cyberMode} />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', gap: '10px', flexWrap: 'wrap' }}>
        <h3 className="result-title" style={{ margin: 0, color: '#f8fafc' }}>📋 DIAGNOSTIC REPORT</h3>
        <button
          type="button"
          onClick={() => setShowSummary((prev) => !prev)}
          style={{
            padding: '6px 12px',
            borderRadius: '6px',
            border: '1px solid #475569',
            backgroundColor: showSummary ? '#2563eb' : '#1e293b',
            color: '#f8fafc',
            fontSize: '12px',
            fontWeight: 'bold',
            cursor: 'pointer',
          }}
        >
          {showSummary ? '📄 Full Report' : '⚡ Summary'}
        </button>
      </div>

      <div
        style={{
          display: viewingSavedScan ? 'grid' : 'block',
          gridTemplateColumns: viewingSavedScan ? 'repeat(auto-fit, minmax(280px, 1fr))' : undefined,
          gap: viewingSavedScan ? '16px' : undefined,
          alignItems: 'start',
        }}
      >
        {viewingSavedScan && (
          <div
            style={{
              textAlign: 'left',
              padding: '14px',
              borderRadius: '10px',
              backgroundColor: '#0f172a',
              border: '1px solid #334155',
              maxHeight: '460px',
              overflowY: 'auto',
            }}
          >
            <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#93c5fd', marginBottom: '8px' }}>
              📄 Saved Contract Text
            </div>
            <pre
              style={{
                margin: 0,
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
                fontFamily: 'inherit',
                fontSize: '12.5px',
                lineHeight: '1.6',
                color: '#cbd5e1',
              }}
            >
              {contractText || viewingSavedScan.title || 'No contract text stored for this legacy saved item.'}
            </pre>
          </div>
        )}

      <div style={{ textAlign: 'left', color: '#e2e8f0' }}>
        {(() => {
          const clauses = parseClauses(analysis);
          if (modelError || riskScore === null || clauses.length === 0) {
            return (
              <div>
                {showSummary && (
                  <div style={{
                    padding: '12px',
                    marginBottom: '12px',
                    borderRadius: '8px',
                    border: '1px solid #f59e0b',
                    backgroundColor: 'rgba(245, 158, 11, 0.12)',
                    color: '#fcd34d',
                    fontSize: '13px',
                    fontWeight: 'bold',
                  }}>
                    ⚡ Executive Summary unavailable: the scan failed or was inconclusive.
                  </div>
                )}
                <div style={{
                  color: '#f87171',
                  fontWeight: 'bold',
                  padding: '15px',
                  marginBottom: '15px',
                  borderRadius: '8px',
                  border: '1px solid #ef4444',
                  backgroundColor: 'rgba(239, 68, 68, 0.1)',
                }}>
                  ❌ SCAN FAILED / INCONCLUSIVE: {modelError || 'No clauses could be parsed from the analysis.'}
                </div>
              </div>
            );
          }

          if (showSummary) {
            return renderSummaryView(clauses);
          }

          return (
            <div>
              {renderTopExecutiveBlock(clauses)}
              <ClauseCards clauses={clauses} cyberMode={cyberMode} />

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '16px' }}>
                <details style={{ padding: '12px', borderRadius: '10px', backgroundColor: '#1e293b', border: '1px solid #334155' }}>
                  <summary style={{ cursor: 'pointer', fontWeight: 'bold', color: '#93c5fd', fontSize: '13.5px' }}>
                    🇮🇳 Safeguard Checklist (Indian Agreements)
                  </summary>
                  <MissingClauseChecklist analysis={analysis} />
                </details>

                {missingSafeguards && (
                  <details style={{ padding: '12px', borderRadius: '10px', backgroundColor: '#1e293b', border: '1px solid #334155' }}>
                    <summary style={{ cursor: 'pointer', fontWeight: 'bold', color: '#93c5fd', fontSize: '13.5px' }}>
                      🛡️ Missing Clauses &amp; Safeguards
                    </summary>
                    <p style={{ margin: '10px 0 0 0', fontSize: '13px', color: '#cbd5e1', lineHeight: '1.6' }}>
                      {missingSafeguards}
                    </p>
                  </details>
                )}

                {negotiationPoints && (
                  <details style={{ padding: '12px', borderRadius: '10px', backgroundColor: '#1e293b', border: '1px solid #334155' }}>
                    <summary style={{ cursor: 'pointer', fontWeight: 'bold', color: '#93c5fd', fontSize: '13.5px' }}>
                      🤝 Negotiation Points
                    </summary>
                    <p style={{ margin: '10px 0 0 0', fontSize: '13px', color: '#cbd5e1', lineHeight: '1.6' }}>
                      {negotiationPoints}
                    </p>
                  </details>
                )}
              </div>
            </div>
          );
        })()}
      </div>
      </div>

      <div style={{ marginTop: '25px', display: 'flex', justifyContent: 'flex-end', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px', borderTop: '1px solid #334155', paddingTop: '15px' }}>
        {!modelError && riskScore !== null && parseClauses(analysis).length > 0 && (
          authUser ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
              <button
                type="button"
                className="btn-download"
                disabled={isCurrentScanSaved || saveStatus === 'duplicate' || savedCount >= savedLimit}
                onClick={() => onSaveContract && onSaveContract()}
                style={{
                  backgroundColor: isCurrentScanSaved || saveStatus === 'saved' || saveStatus === 'duplicate' ? '#10b981' : '#1e293b',
                  border: '1px solid #475569',
                  opacity: savedCount >= savedLimit && !isCurrentScanSaved ? 0.65 : 1,
                  cursor: isCurrentScanSaved || savedCount >= savedLimit ? 'not-allowed' : 'pointer',
                }}
              >
                {isCurrentScanSaved || saveStatus === 'saved' || saveStatus === 'duplicate'
                  ? '✅ Saved'
                  : '💾 Save Contract'}
              </button>
              {!isCurrentScanSaved && (savedCount >= savedLimit || saveStatus === 'limit') && (
                <span style={{ fontSize: '11px', color: '#fcd34d' }}>
                  Saved limit reached ({savedLimit}/{savedLimit}) — delete one to save
                </span>
              )}
              {saveStatus === 'quota' && (
                <span style={{ fontSize: '11px', color: '#f87171' }}>
                  Browser storage quota reached — delete an older contract to save
                </span>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
              <button
                type="button"
                className="btn-download"
                onClick={() => {
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                  if (onOpenProfile) onOpenProfile();
                }}
                style={{ backgroundColor: '#1e293b', color: '#94a3b8', border: '1px solid #334155' }}
              >
                🔒 Save Contract (Sign in required)
              </button>
              <span style={{ fontSize: '11px', color: '#94a3b8' }}>
                Sign in via Profile to save locally
              </span>
            </div>
          )
        )}
        <button className="btn-download" onClick={handleCopy} style={{ backgroundColor: '#334155' }}>
          📋 COPY TEXT
        </button>
        <button className="btn-download" onClick={handleDownload}>
          📄 SAVE PDF REPORT
        </button>
      </div>
    </div>
  );
};

export default ReportDisplay;