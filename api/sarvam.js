export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const sarvamKey = process.env.SARVAM_API_KEY;
  if (!sarvamKey) {
    return res.status(200).json({
      fallback: true,
      provider: 'gemini',
      reason: 'SARVAM_API_KEY is not configured on the server; falling back to Gemini.',
    });
  }

  const { action, input, sourceLanguageCode = 'en-IN', targetLanguageCode = 'hi-IN', fileBase64, fileName } = req.body || {};

  try {
    if (action === 'translate') {
      const response = await fetch('https://api.sarvam.ai/translate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'api-subscription-key': sarvamKey,
        },
        body: JSON.stringify({
          input,
          source_language_code: sourceLanguageCode,
          target_language_code: targetLanguageCode,
          model: 'mayura:v1',
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        return res.status(200).json({
          fallback: true,
          provider: 'gemini',
          reason: data.error?.message || `Sarvam translate failed (${response.status})`,
        });
      }

      return res.status(200).json({
        fallback: false,
        provider: 'sarvam',
        translatedText: data.translated_text || '',
        data,
      });
    }

    if (action === 'parse') {
      const startRes = await fetch('https://api.sarvam.ai/doc-ai/v1/job/parse', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'api-subscription-key': sarvamKey,
        },
        body: JSON.stringify({
          file_name: fileName || 'document.pdf',
          file_base64: fileBase64,
        }),
      });

      const startData = await startRes.json();
      if (!startRes.ok || !startData.job_id) {
        return res.status(200).json({
          fallback: true,
          provider: 'gemini',
          reason: startData.error?.message || `Sarvam doc-ai parse failed (${startRes.status})`,
        });
      }

      const jobId = startData.job_id;
      for (let attempt = 0; attempt < 5; attempt++) {
        await new Promise((r) => setTimeout(r, 1500));
        const pollRes = await fetch(`https://api.sarvam.ai/doc-ai/v1/job/${jobId}/status`, {
          headers: { 'api-subscription-key': sarvamKey },
        });
        const pollData = await pollRes.json();
        if (pollRes.ok && (pollData.status === 'completed' || pollData.state === 'COMPLETED')) {
          return res.status(200).json({
            fallback: false,
            provider: 'sarvam',
            extractedText: pollData.extracted_text || pollData.text || '',
            data: pollData,
          });
        }
        if (!pollRes.ok || pollData.status === 'failed' || pollData.state === 'FAILED') {
          break;
        }
      }

      return res.status(200).json({
        fallback: true,
        provider: 'gemini',
        reason: 'Sarvam doc-ai job did not complete in time; falling back to Gemini.',
      });
    }

    return res.status(400).json({ error: 'Unsupported Sarvam action.' });
  } catch (error) {
    return res.status(200).json({
      fallback: true,
      provider: 'gemini',
      reason: error.message || 'Sarvam request failed; falling back to Gemini.',
    });
  }
}
