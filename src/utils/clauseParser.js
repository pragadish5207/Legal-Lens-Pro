export const parseClauses = (analysisText) => {
  if (!analysisText || typeof analysisText !== 'string') return [];

  const blocks = analysisText.split(/(?=(?:^|\n)\s*[-*]?\s*\*{0,2}Clause:\*{0,2}\s*)/i);
  const clauses = [];

  for (const block of blocks) {
    const clauseMatch = block.match(/(?:^|\n)\s*[-*]?\s*\*{0,2}Clause:\*{0,2}\s*(.+)/i);
    if (!clauseMatch) continue;

    const extractField = (label) => {
      const regex = new RegExp(`(?:^|\\n)\\s*[-*]?\\s*\\*{0,2}${label}:\\*{0,2}\\s*(.+)`, 'i');
      const match = block.match(regex);
      return match ? match[1].replace(/\*\*/g, '').trim() : '';
    };

    const rawClause = clauseMatch[1].replace(/\*\*/g, '').replace(/^["']|["']$/g, '').trim();
    const riskType = extractField('Risk Type') || 'General Risk';
    const rawSeverity = extractField('Severity') || 'Medium';
    const explanation = extractField('Explanation');
    const impact = extractField('Impact');
    const rawLegalRef = extractField('Legal Reference');
    const legalNote =
      rawLegalRef && !/general principles|not applicable|none/i.test(rawLegalRef)
        ? rawLegalRef
        : '';

    let severity = 'caution';
    let severityLabel = 'Caution';
    if (/critical|high/i.test(rawSeverity)) {
      severity = 'high';
      severityLabel = 'High Risk';
    } else if (/low|safe|standard/i.test(rawSeverity)) {
      severity = 'safe';
      severityLabel = 'Safe / Standard';
    }

    const saferClause =
      severity === 'safe'
        ? rawClause
        : `Proposed Safer Clause (${riskType}): Both parties agree to mutually fair, transparent terms with at least 30 days' prior written notice, reasonable liability caps, and compliance with the Indian Contract Act, 1872 and DPDP Act, 2023.`;

    clauses.push({
      clause: rawClause,
      riskType,
      severity,
      severityLabel,
      explanation,
      impact,
      legalNote,
      saferClause,
    });
  }

  return clauses;
};
