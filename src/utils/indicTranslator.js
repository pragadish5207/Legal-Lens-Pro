const INDIC_LANG_CODES = {
  Tamil: 'ta-IN',
  Hindi: 'hi-IN',
  Telugu: 'te-IN',
  Kannada: 'kn-IN',
  Malayalam: 'ml-IN',
  Marathi: 'mr-IN',
  Gujarati: 'gu-IN',
  Bengali: 'bn-IN',
  Punjabi: 'pa-IN',
  Odia: 'or-IN',
  Assamese: 'as-IN',
};

const chunkText = (text, maxLen = 1500) => {
  if (text.length <= maxLen) return [text];
  const chunks = [];
  let current = '';
  for (const line of text.split('\n')) {
    if ((current + '\n' + line).length > maxLen && current) {
      chunks.push(current);
      current = line;
    } else {
      current = current ? `${current}\n${line}` : line;
    }
  }
  if (current) chunks.push(current);
  return chunks;
};

export const translateReportText = async ({ text, targetLanguage, indicEngine = 'Auto' }) => {
  if (!text || !targetLanguage || targetLanguage.toLowerCase() === 'english') {
    return { translatedText: text, translationBadge: 'English (Original)' };
  }

  const targetCode = INDIC_LANG_CODES[targetLanguage];
  let fallbackReason = '';

  if (indicEngine !== 'Gemini' && targetCode) {
    try {
      const chunks = chunkText(text, 1500);
      const translatedChunks = [];
      let usedSarvam = true;

      for (const chunk of chunks) {
        const res = await fetch('/api/sarvam', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'translate',
            input: chunk,
            sourceLanguageCode: 'en-IN',
            targetLanguageCode: targetCode,
          }),
        });
        const data = await res.json();
        if (!res.ok || data.fallback || !data.translatedText) {
          usedSarvam = false;
          fallbackReason = data.reason || `Sarvam HTTP ${res.status}`;
          break;
        }
        translatedChunks.push(data.translatedText);
      }

      if (usedSarvam && translatedChunks.length > 0) {
        return {
          translatedText: translatedChunks.join('\n'),
          translationBadge: 'Translated via Sarvam',
          fallbackReason: '',
        };
      }
    } catch (e) {
      fallbackReason = e.message || 'Sarvam network/timeout error';
    }
  } else if (indicEngine === 'Gemini') {
    fallbackReason = 'Indic Engine set to Gemini Only';
  } else if (!targetCode) {
    fallbackReason = `Sarvam does not support ${targetLanguage}`;
  }

  // Gemini fallback
  try {
    const prompt = `Translate the following legal audit report into ${targetLanguage}.
Keep legal citations, act names (e.g., Indian Contract Act 1872, DPDP Act 2023), and section numbers readable.
Preserve the exact structure and keep the field labels "- Clause:", "- Risk Type:", "- Severity:", "- Explanation:", "- Impact:", "- Legal Reference:" in English so the UI can parse them, while translating their values into ${targetLanguage}.

${text}`;

    const res = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
      }),
    });

    if (res.ok) {
      const data = await res.json();
      const reply = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      if (reply) {
        return {
          translatedText: reply,
          translationBadge: 'Fallback: Gemini',
          fallbackReason,
        };
      }
    }
  } catch (e) {
    // Return original if both fail
  }

  return { translatedText: text, translationBadge: 'English (Original)', fallbackReason };
};
