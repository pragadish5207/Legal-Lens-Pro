export const PATCH_UPDATES = [
  {
    version: "v4.5",
    date: "2-Month Cadence",
    status: "PLANNED",
    title: "Project Horizon: Future Roadmap",
    description: "Exploring advanced AI integrations and ecosystem synergy to transform legal literacy in India.",
    features: [
      "Clause Risk Comparator: Side-by-side redline diff comparing original vs. safer alternative clauses.",
      "Indian Agreement Missing-Clause Checklist: Automated checks for lock-in, notice period, security deposit refund timeline, arbitration seat, and DPDP data retention.",
      "Contextual Contract Chat: A specialized sandbox for real-time Q&A regarding your uploaded documents.",
      "Lens-Link Ecosystem Sync: Direct integration with Study-Lens Pro to learn the theory and rules behind complex legal terms.",
      "Continuous Optimization: Ongoing performance tuning and community-requested feature implementation."
    ]
  },
  {
    version: "v4.0",
    date: "January 2027",
    status: "LATEST",
    title: "Calm Slate UI, Profile Menu & Dual-Window Limits",
    description: "Single low-glare dark slate interface, Google OAuth Profile menu, dual-window Redis rate limiting, and local Saved Contracts.",
    features: [
      "Single Calm Dark Slate UI: Removed dual Pro/Cyber mode toggle for a consistent, low-glare reading experience.",
      "Top-Right Profile Menu & Google OAuth: One-click Google Sign-In with live quota badges.",
      "Dual-Window Rate Limiting: Server-enforced Upstash Redis limits (Guest: 2/hr & 10/day; Signed-in: 10/hr & 50/day).",
      "Local Saved Contracts (15/account): Per-user scoped localStorage cap with duplicate prevention, QuotaExceededError handling, and Sign out session guards.",
      "Side-by-Side Saved Scan Viewer: Click any saved item in Profile to restore both the contract text and full diagnostic report with Copy/PDF export.",
      "Updated Terms & How to Use: Documented January 2027 limits, ephemeral processing, and Profile workflow."
    ]
  },
  {
    version: "v3.5",
    date: "November 2026",
    status: "SHIPPED",
    title: "Clause Cards & Branded PDF Export",
    description: "Actionable clause-level risk cards and anti-cropping PDF reports.",
    features: [
      "Color-Coded Clause Cards: Red (High Risk), Amber (Caution), and Green (Safe/Standard) cards with Indian Contract Act / DPDP Act notes.",
      "Copy Safer Clause: One-click copy of safer alternative wording for flagged clauses.",
      "PDF Export with Watermark & Footer: Clean PDF reports with diagonal LEGAL-LENS PRO watermark and persistent footer."
    ]
  },
  {
    version: "v3.0",
    date: "September 2026",
    status: "SHIPPED",
    title: "Scan Reliability & Error Transparency",
    description: "Hardened API error propagation and Risk-O-Meter failure states.",
    features: [
      "Scan Error Handling: Forwards real Gemini API HTTP status codes and error messages.",
      "No Silent Safe Fallbacks: Displays explicit Failed/Inconclusive states instead of defaulting to 0/10 Safe."
    ]
  },
  {
    version: "v2.5",
    date: "July 2026",
    status: "LIVE",
    title: "The Dashboard Revolution",
    description: "A major UI overhaul and content expansion for a '360-degree' legal experience.",
    features: [
      "SOTA AI Engine: Full migration to Gemini 3 Flash for 2026-grade legal reasoning and 40% faster scans.",
      "New 3-Column Desktop Dashboard: A high-end workspace featuring the 'Why Choose Us' Value Bridge.",
      "The Knowledge Bank: 100+ rotating Legal Tips and Case Studies with manual playback controls.",
      "Smart Verification: Integrated 'Verify on Google' logic for all legal fact-checking.",
      "DPDP Act 2023 Compliance: Enhanced privacy protocols for secure, ephemeral document processing."
    ]
  },
  {
    version: "v2.0",
    date: "May 2026",
    status: "STABLE",
    title: "Cyber Mode & Risk-O-Meter",
    description: "Introduced advanced visualization and theming for high-risk detection.",
    features: [
      "Gamified Risk-O-Meter for visual threat assessment.",
      "Cyber Mode toggle with neon glowing UI.",
      "Indian Law Mode (Specialized for Act 1872).",
      "Translation support for 50+ regional languages."
    ]
  },
  {
    version: "v1.5",
    date: "March 2026",
    status: "STABLE",
    title: "Pan-India Legal Aid Integration",
    description: "Bridged the gap between AI analysis and real-world legal assistance.",
    features: [
      "Integrated 750+ District Legal Services Authorities (DLSA).",
      "Launched 'Find Legal Help Near You' search system.",
      "Added NALSA National Helpline (15100) direct access.",
      "Optimized document processing for regional languages."
    ]
  },
  {
    version: "v1.0",
    date: "January 2026",
    status: "LEGACY",
    title: "The Birth of Legal-Lens",
    description: "The very first version focused on core AI contract analysis.",
    features: [
      "Initial Gemini API integration (Legacy 1.5 Engine).",
      "PDF and Image upload capability.",
      "Manual text analysis field.",
      "Offline status detection."
    ]
  }
];