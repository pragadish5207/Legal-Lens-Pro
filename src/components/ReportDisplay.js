import React, { useState } from 'react';
import RiskGauge from './RiskGauge';
import ClauseCards from './ClauseCards';
import { parseClauses } from '../utils/clauseParser';
import { themes } from '../constants';

const ReportDisplay = ({ analysis, translationBadge, translationReason, riskScore, modelError, loading, cyberMode, resultsRef, handleCopy, handleDownload }) => {
  const [showSummary, setShowSummary] = useState(false);

  // 1. --- LOADING GUARD ---
  // This prevents the "Safe" message from showing while the AI is still thinking
  if (loading) {
    return (
      <div style={{ 
        textAlign: "center", padding: "50px", 
        color: cyberMode ? themes.cyber.accent : "#4da6ff" 
      }}>
        <div className="loading-pulse">🛡️ AUDITOR IS DISSECTING CLAUSES...</div>
        <p style={{fontSize: "12px", marginTop: "10px", opacity: 0.7}}>Please wait for the AI diagnostic.</p>
      </div>
    );
  }

  // 2. --- EMPTY STATE ---
  if (!analysis) return null;

  // 3. --- HELPERS: DEDUPLICATION, SUMMARY & CLEAN HEADINGS ---
  const stripDuplicateKeyRisks = (text) => {
    return text.replace(
      /(?:^|\n)\s*(?:#{1,6}\s*)?3\.\s*KEY RISKS IDENTIFIED[\s\S]*?(?=(?:\n\s*(?:#{1,6}\s*)?4\.\s*POTENTIAL MISSING SAFEGUARDS|\n\s*(?:#{1,6}\s*)?5\.\s*OVERALL ASSESSMENT|$))/i,
      '\n'
    );
  };

  const extractSectionLine = (text, sectionRegex, fallback) => {
    const match = text.match(sectionRegex);
    if (!match || !match[1]) return fallback;
    const firstLine = match[1]
      .split('\n')
      .map((l) => l.replace(/^[-*#\s]+/, '').replace(/\*\*/g, '').trim())
      .find((l) => l.length > 0);
    return firstLine || fallback;
  };

  const renderSummaryView = (clauses) => {
    let riskLabel = 'SAFE';
    if (riskScore > 7) riskLabel = 'DANGER';
    else if (riskScore > 3) riskLabel = 'MODERATE';

    const oneLineWarning = extractSectionLine(
      analysis,
      /2\.\s*ONE-LINE WARNING[^\n]*\n+([\s\S]*?)(?=\n\s*(?:#{1,6}\s*)?3\.|$)/i,
      clauses[0]?.explanation || 'Review flagged clauses carefully before signing.'
    );

    const topIssues = [...clauses]
      .sort((a, b) => (a.severity === 'high' ? -1 : b.severity === 'high' ? 1 : 0))
      .slice(0, 3);

    const nextStep = extractSectionLine(
      analysis,
      /6\.\s*USER ACTION SUGGESTION[^\n]*\n+([\s\S]*?)(?=\n\s*(?:#{1,6}\s*)?7\.|$)/i,
      'Negotiate or remove high-risk clauses before signing.'
    );

    return (
      <div style={{
        padding: '16px',
        borderRadius: '10px',
        backgroundColor: cyberMode ? 'rgba(255,255,255,0.05)' : '#f8f9fa',
        border: cyberMode ? `1px solid ${themes.cyber.secondary}` : '1px solid #dee2e6',
        lineHeight: '1.6',
      }}>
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

  // 4. --- THEME-AWARE FORMATTER ---
  const formatAnalysis = (text) => {
    return text.split("\n").map((line, index) => {
      const trimmed = line.trim();
      if (!trimmed) return null;

      const isMarkdownHeading = /^#{1,6}\s+/.test(trimmed);
      const cleanLine = trimmed.replace(/^#{1,6}\s+/, "").replace(/\*\*/g, "").replace(/\*/g, "");

      if (isMarkdownHeading || /^\d+\.\s+[A-Z\s]{3,}/.test(cleanLine)) {
        return (
          <h4 key={index} style={{
            color: cyberMode ? themes.cyber.secondary : "#0f3c78",
            fontWeight: "bold",
            marginTop: "16px",
            marginBottom: "6px",
            fontSize: "15px",
          }}>
            {cleanLine}
          </h4>
        );
      }

      if (cleanLine.match(/Red Flag/i) || cleanLine.match(/Risk/i)) {
        return (
          <p key={index} style={{ 
            color: "#ff4444", fontWeight: "bold", marginTop: "12px",
            textShadow: cyberMode ? "0 0 5px rgba(255, 0, 0, 0.5)" : "none"
          }}>
            {cleanLine}
          </p>
        );
      }
      return (
        <p key={index} style={{ marginBottom: "8px", lineHeight: "1.6", opacity: 0.9 }}>
          {cleanLine}
        </p>
      );
    });
  };

  return (
    <div 
      className="result-box" 
      ref={resultsRef}
      style={{
        backgroundColor: cyberMode ? "rgba(0, 0, 0, 0.8)" : "#fff",
        border: cyberMode ? `1px solid ${themes.cyber.secondary}` : "none",
        boxShadow: cyberMode ? "0 0 25px rgba(0, 255, 255, 0.2)" : "0 4px 15px rgba(0,0,0,0.1)",
        color: cyberMode ? "#fff" : "#333",
        borderRadius: "15px", padding: "20px", marginTop: "20px", transition: "0.5s"
      }}
    >
      {/* THE ONLY GAUGE: Uses the real score from the hook */}
      <RiskGauge score={riskScore} cyberMode={cyberMode} />
      
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "15px", gap: "10px", flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
          <h3 className="result-title" style={{ margin: 0 }}>📋 DIAGNOSTIC REPORT:</h3>
          {translationBadge && (
            <span
              title={translationReason || translationBadge}
              style={{
                padding: "3px 9px",
                borderRadius: "999px",
                fontSize: "11px",
                fontWeight: "bold",
                backgroundColor:
                  translationBadge === "Translated via Sarvam"
                    ? "rgba(16, 185, 129, 0.16)"
                    : translationBadge === "Fallback: Gemini"
                    ? "rgba(245, 158, 11, 0.16)"
                    : (cyberMode ? "rgba(6, 182, 212, 0.14)" : "#eef2ff"),
                color:
                  translationBadge === "Translated via Sarvam"
                    ? "#10b981"
                    : translationBadge === "Fallback: Gemini"
                    ? "#d97706"
                    : (cyberMode ? themes.cyber.secondary : "#3730a3"),
                border: `1px solid ${
                  translationBadge === "Translated via Sarvam"
                    ? "#10b981"
                    : translationBadge === "Fallback: Gemini"
                    ? "#d97706"
                    : (cyberMode ? themes.cyber.secondary : "#c7d2fe")
                }`,
              }}
            >
              {translationBadge}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => setShowSummary((prev) => !prev)}
          style={{
            padding: "6px 12px",
            borderRadius: "6px",
            border: cyberMode ? `1px solid ${themes.cyber.secondary}` : "1px solid #ccc",
            backgroundColor: showSummary ? (cyberMode ? themes.cyber.secondary : "#0056b3") : (cyberMode ? "#111" : "#f4f4f4"),
            color: showSummary ? "#fff" : (cyberMode ? "#fff" : "#333"),
            fontSize: "12px",
            fontWeight: "bold",
            cursor: "pointer",
          }}
        >
          {showSummary ? "📄 Full Report" : "⚡ Summary"}
        </button>
      </div>

      {translationBadge === "Fallback: Gemini" && translationReason && (
        <p style={{ margin: "0 0 12px 0", fontSize: "11px", color: "#d97706", textAlign: "left" }}>
          ℹ️ Sarvam fallback reason: {translationReason}
        </p>
      )}
      
      <div style={{ textAlign: "left", color: cyberMode ? "#fff" : "#000" }}>
        {(() => {
          const clauses = parseClauses(analysis);
          if (modelError || riskScore === null || clauses.length === 0) {
            return (
              <div>
                {showSummary && (
                  <div style={{
                    padding: "12px",
                    marginBottom: "12px",
                    borderRadius: "8px",
                    border: "1px solid #ffaa00",
                    backgroundColor: "rgba(255, 170, 0, 0.12)",
                    color: cyberMode ? "#ffd166" : "#8a5a00",
                    fontSize: "13px",
                    fontWeight: "bold",
                  }}>
                    ⚡ Executive Summary unavailable: the scan failed or was inconclusive.
                  </div>
                )}
                <div style={{
                  color: "#ff4444",
                  fontWeight: "bold",
                  padding: "15px",
                  marginBottom: "15px",
                  borderRadius: "8px",
                  border: "1px solid #ff4444",
                  backgroundColor: "rgba(255, 68, 68, 0.1)"
                }}>
                  ❌ SCAN FAILED / INCONCLUSIVE: {modelError || "No clauses could be parsed from the analysis."}
                </div>
                {analysis && !analysis.startsWith("❌ SYSTEM FAILURE:") && formatAnalysis(analysis)}
              </div>
            );
          }

          if (showSummary) {
            return renderSummaryView(clauses);
          }

          return (
            <div>
              <ClauseCards clauses={clauses} cyberMode={cyberMode} />
              {formatAnalysis(stripDuplicateKeyRisks(analysis))}
            </div>
          );
        })()}
      </div>
      
      <div style={{marginTop: "25px", textAlign: "right", borderTop: "1px solid #444", paddingTop: "15px"}}>
        <button className="btn-download" onClick={handleCopy} style={{marginRight: "10px", backgroundColor: "#333"}}>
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