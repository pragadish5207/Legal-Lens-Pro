import React from 'react';

const PageTransition = ({ children }) => {
  return (
    <div className="legal-lens-page-transition">
      <style>{`
        @keyframes legalLensPageIn {
          from {
            opacity: 0;
            transform: translateY(8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .legal-lens-page-transition {
          animation: legalLensPageIn 220ms ease-out both;
        }
        @media (prefers-reduced-motion: reduce) {
          .legal-lens-page-transition {
            animation: none;
          }
        }
      `}</style>
      {children}
    </div>
  );
};

export default PageTransition;
