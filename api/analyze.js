const DEFAULT_ADMIN_EMAILS = ['pragadishwar5207@gmail.com'];

const getAdminSet = () => {
  const raw = process.env.ADMIN_EMAILS || '';
  const list = raw
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return new Set([...DEFAULT_ADMIN_EMAILS, ...list]);
};

const verifyGoogleToken = async (idToken) => {
  if (!idToken) return null;
  try {
    const res = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`
    );
    if (!res.ok) return null;
    const info = await res.json();
    if (info.email_verified !== 'true' || !info.email || !info.sub) return null;

    const expectedClientId =
      process.env.GOOGLE_CLIENT_ID ||
      process.env.REACT_APP_GOOGLE_CLIENT_ID ||
      process.env.VITE_GOOGLE_CLIENT_ID;
    if (expectedClientId && info.aud !== expectedClientId) return null;

    return {
      email: info.email.trim().toLowerCase(),
      sub: info.sub,
    };
  } catch {
    return null;
  }
};

const upstashPipeline = async (commands) => {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;

  const res = await fetch(`${url}/pipeline`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(commands),
  });
  if (!res.ok) return null;
  return res.json();
};

const checkDualWindowRateLimit = async ({ keyPrefix, hourlyLimit, dailyLimit, tier }) => {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) {
    return {
      allowed: true,
      rateLimit: {
        tier,
        limits: { hourly: hourlyLimit, daily: dailyLimit },
        remaining: { hourly: hourlyLimit, daily: dailyLimit },
      },
    };
  }

  const hourKey = `llp:rl:h:${keyPrefix}`;
  const dayKey = `llp:rl:d:${keyPrefix}`;

  const readRes = await upstashPipeline([
    ['GET', hourKey],
    ['TTL', hourKey],
    ['GET', dayKey],
    ['TTL', dayKey],
  ]);

  if (!readRes || !Array.isArray(readRes)) {
    return { allowed: true, rateLimit: null };
  }

  const hourlyCount = parseInt(readRes[0]?.result || '0', 10) || 0;
  const hourlyTtl = Math.max(1, parseInt(readRes[1]?.result || '3600', 10) || 3600);
  const dailyCount = parseInt(readRes[2]?.result || '0', 10) || 0;
  const dailyTtl = Math.max(1, parseInt(readRes[3]?.result || '86400', 10) || 86400);

  if (hourlyCount >= hourlyLimit) {
    return {
      allowed: false,
      limitHit: 'hourly',
      retryAfter: hourlyTtl,
      rateLimit: {
        tier,
        limits: { hourly: hourlyLimit, daily: dailyLimit },
        remaining: { hourly: 0, daily: Math.max(0, dailyLimit - dailyCount) },
      },
    };
  }

  if (dailyCount >= dailyLimit) {
    return {
      allowed: false,
      limitHit: 'daily',
      retryAfter: dailyTtl,
      rateLimit: {
        tier,
        limits: { hourly: hourlyLimit, daily: dailyLimit },
        remaining: { hourly: Math.max(0, hourlyLimit - hourlyCount), daily: 0 },
      },
    };
  }

  const incCommands = [['INCR', hourKey]];
  if (hourlyCount === 0) incCommands.push(['EXPIRE', hourKey, 3600]);
  incCommands.push(['INCR', dayKey]);
  if (dailyCount === 0) incCommands.push(['EXPIRE', dayKey, 86400]);
  await upstashPipeline(incCommands);

  return {
    allowed: true,
    rateLimit: {
      tier,
      limits: { hourly: hourlyLimit, daily: dailyLimit },
      remaining: {
        hourly: Math.max(0, hourlyLimit - (hourlyCount + 1)),
        daily: Math.max(0, dailyLimit - (dailyCount + 1)),
      },
    },
  };
};

const callGeminiWithRetry = async ({ modelName, apiKey, contents }) => {
  const maxRetries = 2;
  let lastRes = null;
  let lastData = null;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    if (attempt > 0) {
      await new Promise((r) => setTimeout(r, 800 * attempt));
    }
    lastRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/${modelName}:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents }),
      }
    );
    lastData = await lastRes.json();
    if (lastRes.status !== 503) {
      return { response: lastRes, data: lastData };
    }
  }

  return { response: lastRes, data: lastData };
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const authHeader = req.headers.authorization || '';
    const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const verifiedUser = await verifyGoogleToken(bearerToken || req.body?.idToken);

    const adminSet = getAdminSet();
    let rateLimitInfo = { tier: 'guest', limits: { hourly: 2, daily: 10 }, remaining: { hourly: 2, daily: 10 } };

    if (verifiedUser && adminSet.has(verifiedUser.email)) {
      rateLimitInfo = { tier: 'admin', limits: { hourly: null, daily: null }, remaining: { hourly: null, daily: null } };
    } else {
      const clientIp =
        (req.headers['x-forwarded-for'] || '').split(',')[0].trim() ||
        req.socket?.remoteAddress ||
        'unknown';
      const keyPrefix = verifiedUser ? `u:${verifiedUser.sub}` : `ip:${clientIp}`;
      const hourlyLimit = verifiedUser ? 10 : 2;
      const dailyLimit = verifiedUser ? 50 : 10;
      const tier = verifiedUser ? 'signed-in' : 'guest';

      const rl = await checkDualWindowRateLimit({ keyPrefix, hourlyLimit, dailyLimit, tier });
      if (!rl.allowed) {
        return res.status(429).json({
          error:
            rl.limitHit === 'hourly'
              ? `Hourly limit reached (${hourlyLimit}/hr). Please wait before scanning again.`
              : `Daily limit reached (${dailyLimit}/day). Please try again tomorrow.`,
          limitHit: rl.limitHit,
          retryAfter: rl.retryAfter,
          rateLimit: rl.rateLimit,
        });
      }
      if (rl.rateLimit) rateLimitInfo = rl.rateLimit;
    }

    const { contents } = req.body;
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({ error: 'API Key is missing on the server.' });
    }

    const listResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
    const listData = await listResponse.json();

    if (!listResponse.ok || !listData.models) {
      return res.status(listResponse.ok ? 502 : listResponse.status).json({
        error: listData.error?.message || 'Could not retrieve model list from Google.',
        details: listData.error,
      });
    }

    const textModels = listData.models.filter((m) => {
      const name = m.name.toLowerCase();
      const description = m.description?.toLowerCase() || '';
      const supportsText = m.supportedGenerationMethods?.includes('generateContent');
      const isMultimedia =
        name.includes('veo') ||
        name.includes('lyria') ||
        name.includes('banana') ||
        name.includes('tts') ||
        name.includes('audio') ||
        name.includes('image') ||
        name.includes('embedding') ||
        name.includes('aqa') ||
        description.includes('image generation') ||
        description.includes('video generation') ||
        description.includes('text-to-speech');
      return supportsText && !isMultimedia;
    });

    const selectedModel =
      textModels.find((m) => m.name.includes('gemini-3-flash')) ||
      textModels.find((m) => m.name.includes('flash')) ||
      textModels[0];

    if (!selectedModel) {
      throw new Error('No suitable text-based models found.');
    }

    let { response, data } = await callGeminiWithRetry({
      modelName: selectedModel.name,
      apiKey,
      contents,
    });

    if (response.status === 503) {
      const fallbackModel = textModels.find((m) => m.name !== selectedModel.name && m.name.includes('flash')) ||
        textModels.find((m) => m.name !== selectedModel.name);
      if (fallbackModel) {
        const retryResult = await callGeminiWithRetry({
          modelName: fallbackModel.name,
          apiKey,
          contents,
        });
        response = retryResult.response;
        data = retryResult.data;
      }
    }

    if (!response.ok) {
      return res.status(response.status).json({
        error:
          response.status === 503
            ? 'Gemini AI is temporarily overloaded (503). Please retry in a few seconds.'
            : data.error?.message || 'Gemini API request failed',
        retryable: response.status === 503 || response.status === 429,
        details: data.error,
        rateLimit: rateLimitInfo,
      });
    }

    return res.status(200).json({ ...data, rateLimit: rateLimitInfo });
  } catch (error) {
    console.error('Server Error:', error);
    return res.status(500).json({
      error: 'Failed to process legal scan',
      details: error.message,
    });
  }
}