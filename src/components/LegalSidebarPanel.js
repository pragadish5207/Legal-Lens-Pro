import React, { useState, useEffect, useMemo } from 'react';
import { RESOURCE_CATEGORIES } from '../data/legalResources';
import { themes } from '../constants';

const AUTO_ADVANCE_MS = 6500;

const ChevronLeftIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="15 18 9 12 15 6" />
  </svg>
);

const ChevronRightIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="9 18 15 12 9 6" />
  </svg>
);

const PlayIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <polygon points="6 4 20 12 6 20 6 4" />
  </svg>
);

const PauseIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <rect x="6" y="4" width="4" height="16" rx="1" />
    <rect x="14" y="4" width="4" height="16" rx="1" />
  </svg>
);

const ExternalSearchIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    <polyline points="15 3 21 3 21 9" />
    <line x1="10" y1="14" x2="21" y2="3" />
  </svg>
);

const LegalSidebarPanel = ({ mode = 'tips', items = [], cyberMode = false }) => {
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [index, setIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      const catMatch = category === 'All' || item.category === category;
      if (!catMatch) return false;
      if (!q) return true;
      const haystack = mode === 'tips'
        ? `${item.title} ${item.statuteBadge} ${item.whyItMatters} ${item.actionTip}`
        : `${item.caseName} ${item.court} ${item.citationOrYear} ${item.conflict} ${item.ruling}`;
      return haystack.toLowerCase().includes(q);
    });
  }, [items, category, search, mode]);

  useEffect(() => {
    setIndex(0);
  }, [category, search]);

  useEffect(() => {
    if (!isPlaying || isHovered || filteredItems.length <= 1) return undefined;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % filteredItems.length);
    }, AUTO_ADVANCE_MS);
    return () => clearInterval(timer);
  }, [isPlaying, isHovered, filteredItems.length]);

  const currentItem = filteredItems[index] || null;
  const accent = mode === 'tips'
    ? (cyberMode ? themes.cyber.accent : '#38bdf8')
    : (cyberMode ? themes.cyber.secondary : '#c084fc');

  const padNum = (n) => String(n).padStart(2, '0');

  const handlePrev = () => {
    if (filteredItems.length === 0) return;
    setIndex((prev) => (prev - 1 + filteredItems.length) % filteredItems.length);
  };

  const handleNext = () => {
    if (filteredItems.length === 0) return;
    setIndex((prev) => (prev + 1) % filteredItems.length);
  };

  const handleCopyTip = (item) => {
    const text = `${item.title} (${item.statuteBadge})\nWhy it matters: ${item.whyItMatters}\nWhat to do: ${item.actionTip}`;
    navigator.clipboard.writeText(text);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <aside
      className="sidebar-sticky"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        alignSelf: 'start',
        borderLeft: mode === 'cases' ? `3px solid ${accent}` : undefined,
        borderRight: mode === 'tips' ? `3px solid ${accent}` : undefined,
        boxShadow: cyberMode ? themes.cyber.glow : '0 6px 20px rgba(0, 0, 0, 0.22)',
        background: cyberMode ? 'rgba(13, 14, 28, 0.88)' : 'rgba(17, 24, 39, 0.82)',
        backdropFilter: 'blur(12px)',
        borderRadius: '12px',
        padding: '12px',
      }}
    >
      <style>{`
        @keyframes sidebarProgress {
          from { width: 0%; }
          to { width: 100%; }
        }
      `}</style>

      {/* Header + Inline Search + Counter */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px', marginBottom: '8px' }}>
        <h3 style={{ fontSize: '0.85rem', margin: 0, color: accent, letterSpacing: '0.3px', whiteSpace: 'nowrap' }}>
          {mode === 'tips' ? '⚖️ TIPS' : '📖 CASES'}
        </h3>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={mode === 'tips' ? 'Search...' : 'Search...'}
          aria-label={mode === 'tips' ? 'Search Legal Tips' : 'Search Case Studies'}
          style={{
            flex: 1,
            minWidth: 0,
            padding: '4px 8px',
            borderRadius: '6px',
            border: '1px solid rgba(255,255,255,0.16)',
            backgroundColor: 'rgba(0,0,0,0.35)',
            color: '#f8fafc',
            fontSize: '11px',
          }}
        />
        <span
          style={{
            fontSize: '10px',
            fontWeight: 'bold',
            padding: '2px 7px',
            borderRadius: '999px',
            backgroundColor: 'rgba(255,255,255,0.08)',
            color: '#e2e8f0',
            border: `1px solid ${accent}`,
            whiteSpace: 'nowrap',
          }}
        >
          {filteredItems.length > 0 ? `${padNum(index + 1)}/${padNum(filteredItems.length)}` : '00/00'}
        </span>
      </div>

      {/* Single-Row Horizontally Scrollable Category Filter Pills */}
      <div style={{ display: 'flex', flexWrap: 'nowrap', overflowX: 'auto', gap: '4px', marginBottom: '8px', paddingBottom: '2px' }}>
        {RESOURCE_CATEGORIES.map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              style={{
                padding: '2px 7px',
                borderRadius: '999px',
                fontSize: '10px',
                fontWeight: active ? 'bold' : 'normal',
                border: active ? `1px solid ${accent}` : '1px solid rgba(255,255,255,0.16)',
                backgroundColor: active ? accent : 'rgba(255,255,255,0.05)',
                color: active ? '#0b1120' : '#cbd5e1',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                flexShrink: 0,
                transition: '0.2s',
              }}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Compact Card Body */}
      <div
        style={{
          position: 'relative',
          overflowY: 'auto',
          overflowX: 'hidden',
          borderRadius: '10px',
          padding: '11px',
          backgroundColor: cyberMode ? 'rgba(15, 23, 42, 0.85)' : 'rgba(30, 41, 59, 0.78)',
          border: `1px solid ${cyberMode ? accent : 'rgba(255,255,255,0.12)'}`,
          maxHeight: '220px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          textAlign: 'left',
        }}
      >
        {/* Auto-advance progress bar */}
        {isPlaying && !isHovered && filteredItems.length > 1 && (
          <div
            key={`${mode}-${index}-${category}-${search}`}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              height: '2.5px',
              backgroundColor: accent,
              animation: `sidebarProgress ${AUTO_ADVANCE_MS}ms linear`,
            }}
          />
        )}

        {!currentItem ? (
          <div style={{ fontSize: '13px', color: '#94a3b8', padding: '20px 0', textAlign: 'center' }}>
            No matching {mode === 'tips' ? 'tips' : 'cases'} found.
          </div>
        ) : mode === 'tips' ? (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px', marginBottom: '8px', flexWrap: 'wrap' }}>
              <span style={{
                fontSize: '10.5px',
                fontWeight: 'bold',
                padding: '2px 8px',
                borderRadius: '999px',
                backgroundColor: 'rgba(56, 189, 248, 0.16)',
                color: '#38bdf8',
                border: '1px solid rgba(56, 189, 248, 0.4)',
              }}>
                {currentItem.statuteBadge}
              </span>
              <button
                type="button"
                onClick={() => handleCopyTip(currentItem)}
                aria-label="Copy legal tip"
                style={{
                  padding: '2px 7px',
                  borderRadius: '6px',
                  border: '1px solid rgba(255,255,255,0.2)',
                  backgroundColor: copiedId === currentItem.id ? '#10b981' : 'transparent',
                  color: '#e2e8f0',
                  fontSize: '10.5px',
                  cursor: 'pointer',
                }}
              >
                {copiedId === currentItem.id ? '✅ Copied' : '📋 Copy'}
              </button>
            </div>
            <h4 style={{ margin: '0 0 8px 0', fontSize: '14.5px', color: '#f8fafc', lineHeight: '1.35' }}>
              {currentItem.title}
            </h4>
            <p style={{ margin: '0 0 8px 0', fontSize: '12.5px', color: '#cbd5e1', lineHeight: '1.5' }}>
              <strong style={{ color: '#93c5fd' }}>Why it matters:</strong> {currentItem.whyItMatters}
            </p>
            <p style={{ margin: 0, fontSize: '12.5px', color: '#a7f3d0', lineHeight: '1.5' }}>
              <strong>What to do:</strong> {currentItem.actionTip}
            </p>
          </div>
        ) : (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px', marginBottom: '8px', flexWrap: 'wrap' }}>
              <span style={{
                fontSize: '10.5px',
                fontWeight: 'bold',
                padding: '2px 8px',
                borderRadius: '999px',
                backgroundColor: 'rgba(192, 132, 252, 0.16)',
                color: '#d8b4fe',
                border: '1px solid rgba(192, 132, 252, 0.4)',
              }}>
                {currentItem.citationOrYear} · {currentItem.court}
              </span>
            </div>
            <h4 style={{ margin: '0 0 8px 0', fontSize: '14.5px', color: '#f8fafc', lineHeight: '1.35' }}>
              {currentItem.caseName}
            </h4>
            <p style={{ margin: '0 0 6px 0', fontSize: '12px', color: '#cbd5e1', lineHeight: '1.45' }}>
              <strong style={{ color: '#fda4af' }}>Facts:</strong> {currentItem.conflict}
            </p>
            <p style={{ margin: '0 0 6px 0', fontSize: '12px', color: '#e2e8f0', lineHeight: '1.45' }}>
              <strong style={{ color: '#c4b5fd' }}>Ruling:</strong> {currentItem.ruling}
            </p>
            <p style={{ margin: 0, fontSize: '12px', color: '#a7f3d0', lineHeight: '1.45' }}>
              <strong>How this protects you:</strong> {currentItem.takeaway}
            </p>
          </div>
        )}

        {/* Verify on Google Pill */}
        {currentItem && (
          <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'flex-start' }}>
            <a
              href={`https://www.google.com/search?q=${encodeURIComponent(currentItem.verifyQuery)}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '5px 11px',
                borderRadius: '999px',
                border: `1px solid ${accent}`,
                color: accent,
                fontSize: '11.5px',
                fontWeight: 'bold',
                textDecoration: 'none',
                backgroundColor: 'rgba(255,255,255,0.03)',
              }}
            >
              <ExternalSearchIcon />
              Verify on Google
            </a>
          </div>
        )}
      </div>

      {/* Unified Pill-Shaped Playback Control Dock */}
      <div style={{ display: 'flex', justifyContent: 'center', marginTop: '12px' }}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '4px 10px',
            borderRadius: '999px',
            backgroundColor: 'rgba(0,0,0,0.4)',
            border: `1px solid ${cyberMode ? accent : 'rgba(255,255,255,0.16)'}`,
          }}
        >
          <button
            type="button"
            onClick={handlePrev}
            aria-label={`Previous ${mode === 'tips' ? 'Legal Tip' : 'Case Study'}`}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#e2e8f0',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              padding: '4px',
            }}
          >
            <ChevronLeftIcon />
          </button>
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            aria-label={isPlaying ? 'Pause auto-advance' : 'Play auto-advance'}
            style={{
              background: accent,
              border: 'none',
              color: '#0b1120',
              borderRadius: '999px',
              width: '26px',
              height: '26px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {isPlaying ? <PauseIcon /> : <PlayIcon />}
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label={`Next ${mode === 'tips' ? 'Legal Tip' : 'Case Study'}`}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#e2e8f0',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              padding: '4px',
            }}
          >
            <ChevronRightIcon />
          </button>
        </div>
      </div>

      <p style={{ margin: '10px 0 0 0', fontSize: '10.5px', color: '#94a3b8', textAlign: 'center' }}>
        Educational information only — not legal advice.
      </p>
    </aside>
  );
};

export default LegalSidebarPanel;
