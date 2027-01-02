import './Layout.css';
import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import WhyChooseUs from './components/WhyChooseUs';

// --- STYLES & ASSETS ---
import './App.css';
import ScrollToTop from './ScrollToTop';

// --- PAGES ---
import FAQ from './pages/FAQ';
import Updates from './pages/Updates';
import About from './pages/About';
import Contact from './pages/Contact';
import Terms from './pages/Terms';
import HowToUse from './pages/HowToUse';

// --- DATA & HELPERS ---
import LocalHelp from './LocalHelp';
import { themes, LANGUAGES } from './constants';

// --- NEW COMPONENTS ---
import GatekeeperModal from './components/GatekeeperModal';
import SuggestionBox from './components/SuggestionBox';
import ReportDisplay from './components/ReportDisplay';

// --- NEW HOOKS (The Brains) ---
import { useContractScanner } from './hooks/useContractScanner';
import ContractChat from './components/ContractChat';
import LegalSidebarPanel from './components/LegalSidebarPanel';
import PageTransition from './components/PageTransition';
import ProfileMenu from './components/ProfileMenu';
import { LEGAL_TIPS, CASE_STUDIES } from './data/legalResources';
import { parseClauses } from './utils/clauseParser';
import { exportReportToPdf } from './utils/pdfExport';

const MAX_SAVED_CONTRACTS = 15;
const getSavedKey = (user) => {
  if (!user) return null;
  const id = (user.email || user.sub || '').trim().toLowerCase();
  return id ? `llp_saved_contracts_${id}` : null;
};

const normalizeText = (str) =>
  String(str || '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

const computeScanFingerprint = (contractText, riskScore, diagnosticReport) => {
  const normContract = normalizeText(contractText).slice(0, 12000);
  const normReport = normalizeText(diagnosticReport).slice(0, 24000);
  const scorePart = riskScore === null || riskScore === undefined ? 'na' : String(riskScore);
  return `${scorePart}::${normContract.length}:${normContract.slice(0, 200)}::${normReport.length}:${normReport.slice(0, 300)}`;
};

function App() {
  // --- 1. UI & PREFERENCE STATES ---
  const cyberMode = true;
  const [indianLawMode, setIndianLawMode] = useState(false);
  const [hasAgreed, setHasAgreed] = useState(false);
  const [language, setLanguage] = useState("English");
  const [profileOpen, setProfileOpen] = useState(false);
  const [authUser, setAuthUser] = useState(() => {
    try {
      const saved = sessionStorage.getItem('llp_auth_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [savedContracts, setSavedContracts] = useState(() => {
    try {
      const key = getSavedKey(
        JSON.parse(sessionStorage.getItem('llp_auth_user') || 'null')
      );
      if (!key) return [];
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [viewingSavedScan, setViewingSavedScan] = useState(null);
  const [saveStatus, setSaveStatus] = useState('');
  const [rateLimit, setRateLimit] = useState(null);

  const visibleSavedContracts = authUser ? savedContracts : [];

  const loadUserSavedContracts = (user) => {
    try {
      const key = getSavedKey(user);
      if (!key) {
        setSavedContracts([]);
        return;
      }
      const saved = localStorage.getItem(key);
      setSavedContracts(saved ? JSON.parse(saved) : []);
    } catch {
      setSavedContracts([]);
    }
  };

  const handleSignIn = (user) => {
    setAuthUser(user);
    setRateLimit(null);
    setSaveStatus('');
    loadUserSavedContracts(user);
    try {
      sessionStorage.setItem('llp_auth_user', JSON.stringify(user));
    } catch {}
  };

  const handleSignOut = () => {
    if (window.google?.accounts?.id?.disableAutoSelect) {
      try {
        window.google.accounts.id.disableAutoSelect();
      } catch {}
    }
    setAuthUser(null);
    setRateLimit(null);
    setSavedContracts([]);
    setViewingSavedScan(null);
    setSaveStatus('');
    try {
      sessionStorage.removeItem('llp_auth_user');
    } catch {}
  };

  // --- 2. THE BRAINS (Hooks) ---
  
  const {
    manualText, setManualText, handleFileChange, previews,
    analysis, riskScore, loading, loadingMessage, apiStatus, modelError,
    resultsRef, analyzeContract, handleClear, loadSavedAnalysis
  } = useContractScanner(language, indianLawMode, authUser, setRateLimit);

  // Filter languages for the dropdown list
  const filteredLanguages = LANGUAGES.filter(lang => 
    lang.toLowerCase().startsWith(language.toLowerCase())
  );
  // --- 3. UTILITY HANDLERS ---
  const handleDownload = () => {
    exportReportToPdf({
      analysis,
      riskScore,
      modelError,
      clauses: modelError || riskScore === null ? [] : parseClauses(analysis),
    });
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(analysis);
    alert("✅ Report copied to clipboard!");
  };

  return (
    <Router>
      <div className="App" style={{ 
        backgroundColor: cyberMode ? themes.cyber.bg : themes.pro.bg, 
        color: cyberMode ? themes.cyber.text : themes.pro.text,
        minHeight: "100vh"
      }}>
        <ScrollToTop />
        
        {/* --- GLOBAL RESPONSIVE STYLES --- */}
        <style>{`
          * { box-sizing: border-box !important; }
          body, html, #root {
            width: 100% !important;
            max-width: 100vw !important;
            overflow-x: hidden !important;
            margin: 0 !important;
          }
          .App {
            width: 100% !important;
            padding: 20px !important; 
            display: flex;
            flex-direction: column;
            align-items: center;
          }
          @media (max-width: 767px) {
            .App { padding: 15px !important; }
            h1, h2, h3 { width: 100% !important; word-wrap: break-word !important; text-align: center !important; }
            .result-box { width: 100% !important; margin: 10px 0 !important; padding: 15px !important; }
            button { width: 100% !important; margin: 8px 0 !important; }
            button[style*="fixed"] { width: auto !important; margin: 0 !important; }
          }
        `}</style>

        {/* --- NAVIGATION MENU --- */}
        <nav style={{ 
          padding: '20px', textAlign: 'center', borderBottom: '1px solid #333', 
          marginBottom: '20px', position: 'sticky', top: '0', zIndex: '1000', 
          backgroundColor: cyberMode ? themes.cyber.bg : themes.pro.bg 
        }}>
          <Link to="/" style={{ color: '#4da6ff', margin: '0 15px', textDecoration: 'none', fontWeight: 'bold' }}>Scanner (Home)</Link>
          <Link to="/how-to-use" style={{ color: 'white', margin: '0 15px', textDecoration: 'none' }}>How to Use</Link>
          <Link to="/about" style={{ color: 'white', margin: '0 15px', textDecoration: 'none' }}>About</Link>
          <Link to="/faq" style={{ color: 'white', margin: '0 15px', textDecoration: 'none' }}>FAQ</Link>
          <Link to="/contact" style={{ color: 'white', margin: '0 15px', textDecoration: 'none' }}>Contact</Link>
          <Link to="/terms" style={{ color: 'white', margin: '0 15px', textDecoration: 'none' }}>Terms</Link>
          <Link to="/updates" style={{ color: 'white', margin: '0 15px', textDecoration: 'none' }}>Updates</Link>
        </nav>
        <Routes>
          <Route path="/faq" element={<PageTransition><FAQ /></PageTransition>} />
          <Route path="/updates" element={<PageTransition><Updates cyberMode={cyberMode} themes={themes} /></PageTransition>} />
          <Route path="/how-to-use" element={<PageTransition><Helmet><title>How to Use - Legal-Lens Pro</title></Helmet><HowToUse /></PageTransition>} />
          <Route path="/about" element={<PageTransition><Helmet><title>About - Legal-Lens Pro</title></Helmet><About /></PageTransition>} />
          <Route path="/contact" element={<PageTransition><Helmet><title>Contact - Legal-Lens Pro</title></Helmet><Contact /></PageTransition>} />
          <Route path="/terms" element={<PageTransition><Helmet><title>Terms - Legal-Lens Pro</title></Helmet><Terms /></PageTransition>} />
          
          <Route path="/" element={
            <PageTransition>
              <Helmet>
                <title>Legal-Lens Pro - AI Legal Companion India</title>
                <meta name="description" content="Free AI Legal Assistant in India. Scan contracts for risks, decode legal jargon, and find 750+ District Legal Services Authorities (DLSA) instantly." />
              </Helmet>
              
              {/* --- TOP-RIGHT PROFILE MENU --- */}
              <ProfileMenu
                authUser={authUser}
                onSignIn={handleSignIn}
                onSignOut={handleSignOut}
                rateLimit={rateLimit}
                savedContracts={authUser ? savedContracts : []}
                savedLimit={MAX_SAVED_CONTRACTS}
                isOpen={profileOpen}
                onToggle={setProfileOpen}
                onViewContract={(item) => {
                  const contractText = item.contractText || item.text || '';
                  if (item.diagnosticReport) {
                    loadSavedAnalysis({
                      diagnosticReport: item.diagnosticReport,
                      riskScore: item.riskScore,
                      contractText,
                    });
                    setViewingSavedScan({
                      title: item.title || 'Saved Contract',
                      date: item.date || (item.savedAt ? new Date(item.savedAt).toLocaleDateString() : ''),
                      contractText,
                    });
                  } else {
                    setManualText(contractText);
                    setViewingSavedScan({
                      title: item.title || 'Saved Contract',
                      date: item.date || (item.savedAt ? new Date(item.savedAt).toLocaleDateString() : ''),
                      contractText,
                    });
                  }
                }}
                onDeleteContract={(id) => {
                  const key = getSavedKey(authUser);
                  if (!key) return;
                  setSavedContracts((prev) => {
                    const next = prev.filter((c) => c.id !== id);
                    try {
                      localStorage.setItem(key, JSON.stringify(next));
                    } catch {}
                    return next;
                  });
                  setSaveStatus('');
                }}
              />

              {/* --- GATEKEEPER MODAL --- */}
              {!hasAgreed && <GatekeeperModal onAgree={() => setHasAgreed(true)} />}

              <h1>
                ⚡ <span className="gradient-text">Legal-Lens Pro</span> ⚡ 
                <span 
                  className={apiStatus === "online" ? "live-pulse" : ""}
                  style={{ fontSize: '12px', verticalAlign: 'middle', marginLeft: '10px', color: apiStatus === "online" ? "#28a745" : "#dc3545" }}
                >
                  ● {apiStatus.toUpperCase()}
                </span>
              </h1>

                <p style={{ color: cyberMode ? themes.cyber.accent : '#007bff', fontSize: '1rem', marginTop: '5px',marginBottom: '24px', textAlign: 'center', opacity: 0.9 }}>
  India's Advanced AI Contract Analyzer | Spot Red Flags Instantly | 50+ Languages & 750+ DLSA Integration
</p>

              <div className="legal-lens-layout">
  {/* A. LEFT SIDEBAR: LEGAL TIPS */}
  <LegalSidebarPanel mode="tips" items={LEGAL_TIPS} cyberMode={cyberMode} />

  {/* B. CENTER COLUMN: THE MAIN SCANNER */}
  <main className="main-scanner-content">
    {/* --- SYSTEM ERROR DISPLAY --- */}
    {modelError && (
      <div style={{ 
        backgroundColor: "#2d0a0a", padding: "10px", margin: "10px auto", 
        borderRadius: "5px", maxWidth: "600px", fontSize: "12px", 
        border: "1px solid #ff4444", color: "#ff8888" 
      }}>
        <strong>🚨 SYSTEM ERROR:</strong> {modelError}
      </div>
    )}

    {/* --- UPLOAD SECTION --- */}
    <div className="upload-box">
      <input 
        type="file" multiple accept="image/*,application/pdf" 
        onChange={handleFileChange} 
      />
      <p style={{marginTop: "10px", fontSize: "12px", color: "#888"}}>
        (Supports: JPG, PNG, PDF)
      </p>
    </div>

    {/* --- PREVIEW GALLERY --- */}
    <div className="preview-container">
      {previews.map((file, index) => (
        <div key={index} className="preview-item">
          {file.type.includes("image") ? (
            <img src={file.url} alt="preview" style={{width: "80px", height: "80px", objectFit: "cover", borderRadius: "4px"}} />
          ) : (
            <div style={{
              width: "80px", height: "80px", display: "flex", alignItems: "center", 
              justifyContent: "center", flexDirection: "column", color: "#e0e0e0"
            }}>
              📄 <span style={{fontSize: "9px", marginTop: "5px"}}>{file.name.substring(0, 10)}...</span>
            </div>
          )}
        </div>
      ))}
    </div>

    {/* --- MANUAL TEXT INPUT AREA --- */}
    <textarea
      placeholder="Or paste your contract text, email, or WhatsApp message here..."
      value={manualText}
      onChange={(e) => setManualText(e.target.value)}
      style={{
        width: "100%", height: "120px", marginTop: "20px", padding: "15px",
        backgroundColor: "#1a1a1a", color: "#fff", border: "1px dashed #555", borderRadius: "10px",
        fontSize: "14px", fontFamily: "monospace"
      }}
    />

    {/* --- ACTION BUTTONS & SETTINGS --- */}
    <div style={{ display: "flex", justifyContent: "center", gap: "15px", margin: "20px 0", flexWrap: "wrap" }}>
      <div style={{ display: "inline-block" }}>
        <input 
          list="language-options" 
          placeholder="Type language..." 
          value={language} 
          onChange={(e) => setLanguage(e.target.value)}
          style={{
            padding: "10px", borderRadius: "5px", border: "1px solid #444",
            backgroundColor: "#222", color: "#fff", width: "150px", fontSize: "14px"
          }}
        />
        <datalist id="language-options">
          {filteredLanguages.map((lang) => (
            <option key={lang} value={lang} />
          ))}
        </datalist>
      </div>

      <label style={{ display: "flex", alignItems: "center", cursor: "pointer", color: "#fff" }}>
        <input 
          type="checkbox" 
          checked={indianLawMode} 
          onChange={(e) => setIndianLawMode(e.target.checked)}
          style={{ marginRight: "8px", transform: "scale(1.2)" }}
        />
        Indian Law Mode
      </label>

      <button className="btn-scan" onClick={analyzeContract} disabled={loading}>
        {loading ? `⏳ ${loadingMessage}` : `🔍 SCAN FILES`}
      </button>

      <button className="btn-clear" onClick={handleClear}>
        🗑️ RESET
      </button>
    </div>

    {/* --- RESULTS & REPORTS --- */}
    <ReportDisplay 
      analysis={analysis}
      riskScore={riskScore}
      modelError={modelError}
      loading={loading}
      cyberMode={cyberMode}
      resultsRef={resultsRef}
      handleCopy={handleCopy}
      handleDownload={handleDownload}
      authUser={authUser}
      contractText={viewingSavedScan ? viewingSavedScan.contractText : manualText}
      viewingSavedScan={viewingSavedScan}
      onExitSavedView={() => {
        setViewingSavedScan(null);
        handleClear();
      }}
      saveStatus={saveStatus}
      savedCount={visibleSavedContracts.length}
      savedLimit={MAX_SAVED_CONTRACTS}
      isCurrentScanSaved={Boolean(
        authUser &&
        analysis &&
        (() => {
          const liveFp = computeScanFingerprint(manualText, riskScore, analysis);
          return visibleSavedContracts.some((c) => {
            const existingFp =
              c.fingerprint ||
              computeScanFingerprint(c.contractText || c.text, c.riskScore, c.diagnosticReport);
            return existingFp === liveFp;
          });
        })()
      )}
      onOpenProfile={() => setProfileOpen(true)}
      onSaveContract={() => {
        const key = getSavedKey(authUser);
        if (!key || modelError || riskScore === null || !analysis) return;

        const trimmedContract = (manualText || '').slice(0, 12000);
        const trimmedReport = (analysis || '').slice(0, 24000);
        const fingerprint = computeScanFingerprint(trimmedContract, riskScore, trimmedReport);

        const alreadySaved = visibleSavedContracts.some((c) => {
          const existingFp =
            c.fingerprint ||
            computeScanFingerprint(c.contractText || c.text, c.riskScore, c.diagnosticReport);
          return existingFp === fingerprint;
        });
        if (alreadySaved) {
          setSaveStatus('duplicate');
          return;
        }

        if (visibleSavedContracts.length >= MAX_SAVED_CONTRACTS) {
          setSaveStatus('limit');
          return;
        }

        const snippet = (manualText || analysis || 'Scanned Contract').trim().slice(0, 42);
        const riskLevel =
          riskScore > 7
            ? 'DANGER'
            : riskScore > 3
            ? 'MODERATE'
            : 'SAFE';
        const entry = {
          id: Date.now(),
          fingerprint,
          title: snippet || 'Scanned Contract',
          savedAt: new Date().toISOString(),
          date: new Date().toLocaleDateString(),
          riskScore,
          riskLevel,
          contractText: trimmedContract,
          diagnosticReport: trimmedReport,
        };
        const next = [entry, ...visibleSavedContracts];
        try {
          localStorage.setItem(key, JSON.stringify(next));
          setSavedContracts(next);
          setSaveStatus('saved');
        } catch (err) {
          setSaveStatus('quota');
        }
      }}
    />

<WhyChooseUs cyberMode={cyberMode} themes={themes} />

    <SuggestionBox />

    <div className="section-container" style={{ maxWidth: '600px', margin: '20px auto' }}>
      <LocalHelp cyberMode={cyberMode} />
    </div>
  </main>

  {/* C. RIGHT SIDEBAR: CASE STUDIES */}
  <LegalSidebarPanel mode="cases" items={CASE_STUDIES} cyberMode={cyberMode} />
</div>
            </PageTransition>
          } />
        </Routes>

        {/* --- FOOTER: Professional Branding --- */}
        <footer style={{ 
          marginTop: "100px", padding: "50px 20px", borderTop: "1px solid #444", 
          fontSize: "16px", color: "#999", textAlign: "center", lineHeight: "2"
        }}>
          <p style={{ maxWidth: "800px", margin: "0 auto 20px auto" }}>
            ⚠️ <strong>LEGAL DISCLAIMER:</strong> This AI tool is for general info only and not professional legal advice.
          </p>
          <p style={{ fontSize: "20px", fontWeight: "bold" }}>
            © 2026 <span className="gradient-text">Pragadishwar</span> — Built with Google Gemini API
          </p>
          <p style={{ fontSize: "13px", color: "#94a3b8", marginTop: "8px", display: "flex", justifyContent: "center", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
            <span style={{ color: "#64748b" }}>More Projects:</span>
            <a
              href="https://study-lens-pro.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "#93c5fd", textDecoration: "none" }}
            >
              Study-Lens Pro
            </a>
            <span style={{ color: "#475569" }}>•</span>
            <a
              href="https://pragadish5207.github.io/zero-to-seo/"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "#93c5fd", textDecoration: "none" }}
            >
              Zero to SEO
            </a>
            <span style={{ color: "#475569" }}>•</span>
            <a
              href="https://github.com/pragadish5207"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "#93c5fd", textDecoration: "none" }}
            >
              GitHub
            </a>
          </p>
          <p style={{ fontSize: "12px", color: "#555", marginTop: "10px" }}>
            AI Classroom Foundation Graduate | Generative AI Mastermind
          </p>
        </footer>
        <ContractChat
        analysis={analysis}
        manualText={manualText}
        modelError={modelError}
        riskScore={riskScore}
        cyberMode={cyberMode}
      />
    </div>
    </Router>
  );
}

export default App;