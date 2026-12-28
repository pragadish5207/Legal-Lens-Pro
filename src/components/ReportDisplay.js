import React from 'react';
import RiskGauge from './RiskGauge';
import ClauseCards from './ClauseCards';
import { parseClauses } from '../utils/clauseParser';
import { themes } from '../constants';

const ReportDisplay = ({ analysis, riskScore, modelError, loading, cyberMode, resultsRef, handleCopy, handleDownload }) => {
  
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

  // 3. --- THEME-AWARE FORMATTER ---
  const formatAnalysis = (text) => {
    return text.split("\n").map((line, index) => {
      const cleanLine = line.replace(/\*\*/g, "").replace(/\*/g, "");

      if (cleanLine.match(/Red Flag/i) || cleanLine.match(/Risk/i)) {
        return (
          <p key={index} style={{ 
            color: "#ff4444", fontWeight: "bold", marginTop: "15px",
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
      
      <h3 className="result-title">📋 DIAGNOSTIC REPORT:</h3>
      
      <div style={{ textAlign: "left", color: cyberMode ? "#fff" : "#000" }}>
        {(() => {
          const clauses = parseClauses(analysis);
          if (modelError || riskScore === null || clauses.length === 0) {
            return (
              <div>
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

          return (
            <div>
              <ClauseCards clauses={clauses} cyberMode={cyberMode} />
              {formatAnalysis(analysis)}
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