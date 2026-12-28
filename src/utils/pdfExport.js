import { jsPDF } from 'jspdf';

export const exportReportToPdf = ({ analysis, riskScore, modelError, clauses = [] }) => {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 40;
  const maxWidth = pageWidth - margin * 2;
  let y = 50;

  const ensureSpace = (needed = 20) => {
    if (y + needed > pageHeight - margin - 30) {
      doc.addPage();
      y = margin;
    }
  };

  const addWrappedText = (text, { fontSize = 10, bold = false, color = [30, 30, 30], lineHeight = 14 } = {}) => {
    if (!text) return;
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(fontSize);
    doc.setTextColor(...color);
    const lines = doc.splitTextToSize(String(text), maxWidth);
    for (const line of lines) {
      ensureSpace(lineHeight);
      doc.text(line, margin, y);
      y += lineHeight;
    }
  };

  // Header
  addWrappedText('Legal-Lens Pro — AI Diagnostic Report', { fontSize: 18, bold: true, color: [15, 60, 120], lineHeight: 22 });
  addWrappedText(`Generated: ${new Date().toLocaleString()}`, { fontSize: 9, color: [110, 110, 110], lineHeight: 14 });
  y += 8;

  // Risk-O-Meter Status
  const isInvalid = riskScore === null || riskScore === undefined || Number.isNaN(riskScore);
  let riskLabel = 'FAILED / INCONCLUSIVE (N/A)';
  let riskColor = [200, 40, 40];
  if (!isInvalid) {
    if (riskScore > 7) {
      riskLabel = `DANGER (${riskScore}/10)`;
      riskColor = [200, 30, 30];
    } else if (riskScore > 3) {
      riskLabel = `MODERATE (${riskScore}/10)`;
      riskColor = [190, 120, 0];
    } else {
      riskLabel = `SAFE (${riskScore}/10)`;
      riskColor = [30, 140, 60];
    }
  }
  addWrappedText(`Risk-O-Meter Status: ${riskLabel}`, { fontSize: 13, bold: true, color: riskColor, lineHeight: 18 });
  y += 6;

  // Disclaimer
  addWrappedText(
    'DISCLAIMER: This AI-generated report is for educational purposes only and DOES NOT constitute legal advice.',
    { fontSize: 9, bold: true, color: [90, 90, 90], lineHeight: 13 }
  );
  y += 10;

  // Error / Inconclusive message
  if (modelError || isInvalid) {
    addWrappedText(
      `SCAN FAILED / INCONCLUSIVE: ${modelError || 'Unable to determine risk score.'}`,
      { fontSize: 11, bold: true, color: [200, 30, 30], lineHeight: 15 }
    );
    y += 10;
  }

  // Clause Cards
  if (clauses.length > 0) {
    addWrappedText(`Clause-by-Clause Breakdown (${clauses.length})`, { fontSize: 13, bold: true, color: [20, 20, 20], lineHeight: 18 });
    y += 4;

    clauses.forEach((c, idx) => {
      ensureSpace(60);
      const sevColor = c.severity === 'high' ? [200, 30, 30] : c.severity === 'safe' ? [30, 140, 60] : [190, 120, 0];
      addWrappedText(`${idx + 1}. [${c.severityLabel.toUpperCase()}] ${c.riskType}`, { fontSize: 11, bold: true, color: sevColor, lineHeight: 15 });
      addWrappedText(`Clause: "${c.clause}"`, { fontSize: 10, color: [40, 40, 40], lineHeight: 14 });
      if (c.explanation) {
        addWrappedText(`Why it matters: ${c.explanation}`, { fontSize: 9.5, color: [60, 60, 60], lineHeight: 13 });
      }
      addWrappedText(`Indian Contract Act / DPDP Act Note: ${c.legalNote}`, { fontSize: 9.5, color: [0, 75, 150], lineHeight: 13 });
      addWrappedText(`Safer Clause: ${c.saferClause}`, { fontSize: 9.5, color: [30, 110, 50], lineHeight: 13 });
      y += 8;
    });
  } else if (analysis && !analysis.startsWith('❌ SYSTEM FAILURE:')) {
    addWrappedText('Diagnostic Details:', { fontSize: 12, bold: true, color: [20, 20, 20], lineHeight: 16 });
    y += 4;
    addWrappedText(analysis, { fontSize: 10, color: [40, 40, 40], lineHeight: 14 });
  }

  const drawWatermark = () => {
    doc.saveGraphicsState();
    if (doc.GState) {
      doc.setGState(new doc.GState({ opacity: 0.08 }));
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.setTextColor(150, 150, 150);
    for (let wy = 80; wy < pageHeight; wy += 160) {
      for (let wx = 40; wx < pageWidth; wx += 220) {
        doc.text('LEGAL-LENS PRO', wx, wy, { angle: 35, align: 'center' });
      }
    }
    doc.restoreGraphicsState();
  };

  const drawFooter = (pageNum, totalPages) => {
    const footerY = pageHeight - 32;
    doc.setDrawColor(200, 200, 200);
    doc.setLineWidth(0.5);
    doc.line(margin, footerY - 12, pageWidth - margin, footerY - 12);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(110, 110, 110);
    doc.text('Educational purposes only — not legal advice.', margin, footerY);
    doc.text('https://legal-lens-dun.vercel.app/', margin, footerY + 11);
    doc.text(`Page ${pageNum} of ${totalPages}`, pageWidth - margin, footerY + 5, { align: 'right' });
  };

  const totalPages = doc.internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    drawWatermark();
    drawFooter(i, totalPages);
  }

  doc.save('legal-lens-report.pdf');
};
