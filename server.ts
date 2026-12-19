import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import {
  clusterDuplicateStories,
  filterArticles,
  isSafeHttpUrl,
  weatherCodeToLabel,
} from './src/utils/newsLogic';
import { DEMO_ARTICLES, DEMO_YOUTUBE_VIDEOS } from './src/data/demoData';
import type {
  CitySearchResult,
  DataMode,
  NewsArticle,
  NewsCategory,
  NotificationLogEntry,
  SummaryLength,
  WeatherData,
  YouTubeVideo,
} from './src/types/news';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const GNEWS_API_KEY = process.env.GNEWS_API_KEY || '';
const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY || '';
const FIREBASE_CLIENT_CONFIGURED = Boolean(
  process.env.VITE_FIREBASE_API_KEY && process.env.VITE_FIREBASE_PROJECT_ID
);

const ai = GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: GEMINI_API_KEY,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

// ---------------------------------------------------------------------------
// Server caches (in-memory, zero secrets persisted)
// ---------------------------------------------------------------------------

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
  updatedAt: string;
}

const newsCache = new Map<string, CacheEntry<{ articles: NewsArticle[]; dataMode: DataMode }>>();
const weatherCache = new Map<string, CacheEntry<WeatherData>>();
const youtubeCache = new Map<string, CacheEntry<{ videos: YouTubeVideo[]; dataMode: DataMode; fetchedAt: string }>>();
const summaryCache = new Map<string, { headline: string; englishSummary: string; hindiSummary: string; updatedAt: string }>();

let lastWeatherStatus: 'ok' | 'degraded' = 'ok';
const notificationLogs: NotificationLogEntry[] = [];

// ---------------------------------------------------------------------------
// Simple per-IP rate limiter for API routes
// ---------------------------------------------------------------------------

const rateBuckets = new Map<string, { count: number; resetAt: number }>();
function rateLimit(maxPerMinute: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip || 'local';
    const key = `${ip}:${req.path}`;
    const now = Date.now();
    const bucket = rateBuckets.get(key);
    if (!bucket || bucket.resetAt < now) {
      rateBuckets.set(key, { count: 1, resetAt: now + 60_000 });
      next();
      return;
    }
    bucket.count += 1;
    if (bucket.count > maxPerMinute) {
      res.status(429).json({ error: 'Too many requests. Please slow down and try again.' });
      return;
    }
    next();
  };
}

// ---------------------------------------------------------------------------
// GNews helper
// ---------------------------------------------------------------------------

function mapGNewsCategory(cat?: string): string {
  const lower = (cat || 'general').toLowerCase();
  if (lower === 'india' || lower === 'education' || lower === 'environment') return 'nation';
  if (lower === 'ai' || lower === 'technology') return 'technology';
  if (lower === 'business') return 'business';
  if (lower === 'sports') return 'sports';
  if (lower === 'science') return 'science';
  if (lower === 'entertainment') return 'entertainment';
  if (lower === 'world') return 'world';
  return 'general';
}

function classifyGNewsArticle(title: string, desc: string, requestedCat?: string): NewsCategory {
  const hay = `${title} ${desc}`.toLowerCase();
  if (/\b(ai|artificial intelligence|llm|machine learning|openai|gemini|neural)\b/.test(hay)) return 'AI';
  if (/\b(climate|solar|emission|environment|wildlife|ocean|renewable)\b/.test(hay)) return 'Environment';
  if (/\b(university|school|student|exam|education|curriculum)\b/.test(hay)) return 'Education';
  if (requestedCat && requestedCat !== 'All') {
    const valid: NewsCategory[] = [
      'India', 'World', 'Technology', 'AI', 'Business', 'Sports',
      'Science', 'Education', 'Entertainment', 'Environment',
    ];
    const match = valid.find((c) => c.toLowerCase() === requestedCat.toLowerCase());
    if (match) return match;
  }
  return 'India';
}

async function fetchLiveOrDemoNews(params: {
  category?: string;
  query?: string;
  country?: string;
  bypassCache?: boolean;
}): Promise<{ articles: NewsArticle[]; dataMode: DataMode; notice?: string }> {
  const cacheKey = `${params.category || 'All'}|${params.query || ''}|${params.country || 'ALL'}`;
  const cached = newsCache.get(cacheKey);
  if (!params.bypassCache && cached && cached.expiresAt > Date.now()) {
    return {
      articles: cached.value.articles,
      dataMode: cached.value.dataMode === 'live' ? 'cached' : cached.value.dataMode,
    };
  }

  if (!GNEWS_API_KEY) {
    const filtered = filterArticles(DEMO_ARTICLES, {
      category: (params.category as NewsCategory | 'All') || 'All',
      query: params.query,
      country: (params.country as 'ALL' | 'IN' | 'GLOBAL') || 'ALL',
    });
    return {
      articles: filtered,
      dataMode: 'demo',
    };
  }

  try {
    const isSearch = Boolean(params.query && params.query.trim().length > 0);
    const endpoint = new URL(
      isSearch ? 'https://gnews.io/api/v4/search' : 'https://gnews.io/api/v4/top-headlines'
    );
    endpoint.searchParams.set('apikey', GNEWS_API_KEY);
    endpoint.searchParams.set('lang', 'en');
    endpoint.searchParams.set('max', '10');
    if (isSearch) {
      endpoint.searchParams.set('q', params.query!.trim().slice(0, 80));
    } else {
      endpoint.searchParams.set('category', mapGNewsCategory(params.category));
      if (params.country === 'IN' || params.category === 'India') {
        endpoint.searchParams.set('country', 'in');
      }
    }

    const resp = await fetch(endpoint.toString(), { signal: AbortSignal.timeout(8000) });
    if (!resp.ok) {
      throw new Error(
        resp.status === 429
          ? 'Daily news limit reached. Showing cached or sample stories.'
          : 'News is temporarily unavailable.'
      );
    }

    const json = (await resp.json()) as {
      articles?: Array<{
        title?: string;
        description?: string;
        url?: string;
        image?: string;
        publishedAt?: string;
        source?: { name?: string };
      }>;
    };

    const raw = json.articles || [];
    const fetchedAt = new Date().toISOString();
    const normalized: NewsArticle[] = raw
      .filter((item) => item.title && item.url && isSafeHttpUrl(item.url))
      .map((item, idx) => {
        const title = String(item.title).trim();
        const desc = String(item.description || '').trim();
        const cat = classifyGNewsArticle(title, desc, params.category);
        return {
          id: `gnews-${crypto.createHash('sha1').update(item.url!).digest('hex').slice(0, 12)}`,
          title,
          titleHi: title,
          description: desc,
          englishSummary: desc || title,
          hindiSummary: desc || title,
          imageUrl: item.image && isSafeHttpUrl(item.image) ? item.image : undefined,
          sourceName: String(item.source?.name || 'News Source'),
          sourceUrl: item.url!,
          category: cat,
          country: params.country === 'GLOBAL' || params.category === 'World' ? 'GLOBAL' : 'IN',
          publishedAt: item.publishedAt || fetchedAt,
          fetchedAt,
          isBreaking: idx === 0 && !isSearch && (params.category === 'India' || params.category === 'World'),
          importanceScore: Math.max(5, 10 - idx),
          verificationStatus: 'attributed',
          storyGroupId: `grp-${crypto.createHash('sha1').update(title.toLowerCase()).digest('hex').slice(0, 8)}`,
          relatedSources: [
            {
              name: String(item.source?.name || 'News Source'),
              url: item.url!,
              publishedAt: item.publishedAt || fetchedAt,
            },
          ],
          dataMode: 'live',
          readTimeMinutes: 2,
        };
      });

    newsCache.set(cacheKey, {
      value: { articles: normalized, dataMode: 'live' },
      expiresAt: Date.now() + 10 * 60_000,
      updatedAt: fetchedAt,
    });
    return { articles: normalized, dataMode: 'live' };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'News is temporarily unavailable.';
    const filtered = filterArticles(DEMO_ARTICLES, {
      category: (params.category as NewsCategory | 'All') || 'All',
      query: params.query,
      country: (params.country as 'ALL' | 'IN' | 'GLOBAL') || 'ALL',
    });
    return {
      articles: filtered,
      dataMode: 'demo',
      notice: msg,
    };
  }
}

// ---------------------------------------------------------------------------
// Express App
// ---------------------------------------------------------------------------

const app = express();
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    geminiConfigured: Boolean(ai),
    gnewsConfigured: Boolean(GNEWS_API_KEY),
    youtubeConfigured: Boolean(YOUTUBE_API_KEY),
    firebaseClientConfigured: FIREBASE_CLIENT_CONFIGURED,
    weatherStatus: lastWeatherStatus,
  });
});

app.get('/api/news', rateLimit(60), async (req, res) => {
  const category = typeof req.query.category === 'string' ? req.query.category : 'All';
  const query = typeof req.query.q === 'string' ? req.query.q : '';
  const country = typeof req.query.country === 'string' ? req.query.country : 'ALL';
  const bypassCache = req.query.refresh === '1';

  const result = await fetchLiveOrDemoNews({ category, query, country, bypassCache });
  const clusters = clusterDuplicateStories(result.articles);
  const clusteredArticles = clusters.map((c) => c.lead);

  res.json({
    articles: clusteredArticles,
    clustersCount: clusters.length,
    totalSources: clusters.reduce((sum, c) => sum + c.relatedCount, 0),
    dataMode: result.dataMode,
    notice: result.notice,
    fetchedAt: new Date().toISOString(),
  });
});

app.get('/api/briefing', rateLimit(30), async (req, res) => {
  const indiaCount = Math.min(10, Math.max(1, Number(req.query.india) || 5));
  const worldCount = Math.min(10, Math.max(1, Number(req.query.world) || 5));
  const techCount = Math.min(6, Math.max(1, Number(req.query.tech) || 3));
  const businessCount = Math.min(6, Math.max(1, Number(req.query.business) || 3));
  const sportsCount = Math.min(6, Math.max(1, Number(req.query.sports) || 2));

  const all = await fetchLiveOrDemoNews({ category: 'All', country: 'ALL' });
  const clustered = clusterDuplicateStories(all.articles).map((c) => c.lead);

  res.json({
    generatedAt: new Date().toISOString(),
    dataMode: all.dataMode,
    notice: all.notice,
    sections: {
      india: clustered.filter((a) => a.category === 'India' || a.country === 'IN').slice(0, indiaCount),
      world: clustered.filter((a) => a.category === 'World' || a.country === 'GLOBAL').slice(0, worldCount),
      tech: clustered.filter((a) => a.category === 'AI' || a.category === 'Technology').slice(0, techCount),
      business: clustered.filter((a) => a.category === 'Business').slice(0, businessCount),
      sports: clustered.filter((a) => a.category === 'Sports').slice(0, sportsCount),
    },
  });
});

// ---------------------------------------------------------------------------
// Open-Meteo Weather & Geocoding (No API key required — live!)
// ---------------------------------------------------------------------------

app.get('/api/weather', rateLimit(40), async (req, res) => {
  const lat = Number(req.query.lat ?? 28.6139);
  const lon = Number(req.query.lon ?? 77.209);
  const city = String(req.query.city || 'New Delhi').slice(0, 64);
  const country = String(req.query.country || '').slice(0, 48);

  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    res.status(400).json({ error: 'Invalid geographic coordinates.' });
    return;
  }

  const key = `${lat.toFixed(2)},${lon.toFixed(2)}`;
  const cached = weatherCache.get(key);
  if (req.query.refresh !== '1' && cached && cached.expiresAt > Date.now()) {
    res.json({ ...cached.value, dataMode: 'cached' as DataMode });
    return;
  }

  try {
    const url = new URL('https://api.open-meteo.com/v1/forecast');
    url.searchParams.set('latitude', lat.toFixed(4));
    url.searchParams.set('longitude', lon.toFixed(4));
    url.searchParams.set(
      'current',
      'temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m'
    );
    url.searchParams.set(
      'daily',
      'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max'
    );
    url.searchParams.set('timezone', 'auto');
    url.searchParams.set('forecast_days', '5');

    const resp = await fetch(url.toString(), { signal: AbortSignal.timeout(7000) });
    if (!resp.ok) throw new Error(`Open-Meteo returned status ${resp.status}`);
    const data = (await resp.json()) as {
      current?: {
        temperature_2m: number;
        relative_humidity_2m: number;
        apparent_temperature: number;
        weather_code: number;
        wind_speed_10m: number;
      };
      daily?: {
        time: string[];
        weather_code: number[];
        temperature_2m_max: number[];
        temperature_2m_min: number[];
        precipitation_probability_max: number[];
      };
    };

    const cur = data.current;
    if (!cur) throw new Error('Weather response missing current conditions');
    const cond = weatherCodeToLabel(cur.weather_code);
    const forecast = (data.daily?.time || []).map((date, i) => {
      const code = data.daily?.weather_code?.[i] ?? 0;
      const fcLabel = weatherCodeToLabel(code);
      return {
        date,
        tempMax: Math.round(data.daily?.temperature_2m_max?.[i] ?? cur.temperature_2m),
        tempMin: Math.round(data.daily?.temperature_2m_min?.[i] ?? cur.temperature_2m - 4),
        weatherCode: code,
        condition: fcLabel.en,
        conditionHi: fcLabel.hi,
        precipitationProb: Math.round(data.daily?.precipitation_probability_max?.[i] ?? 0),
      };
    });

    const weather: WeatherData = {
      city,
      country: country || undefined,
      latitude: lat,
      longitude: lon,
      temperature: Math.round(cur.temperature_2m),
      feelsLike: Math.round(cur.apparent_temperature),
      humidity: Math.round(cur.relative_humidity_2m),
      windSpeed: Math.round(cur.wind_speed_10m),
      weatherCode: cur.weather_code,
      condition: cond.en,
      conditionHi: cond.hi,
      updatedAt: new Date().toISOString(),
      forecast,
      dataMode: 'live',
    };

    weatherCache.set(key, {
      value: weather,
      expiresAt: Date.now() + 15 * 60_000,
      updatedAt: weather.updatedAt,
    });
    lastWeatherStatus = 'ok';
    res.json(weather);
  } catch {
    lastWeatherStatus = 'degraded';
    res.status(503).json({ error: 'Weather is temporarily unavailable.' });
  }
});

app.get('/api/weather/search', rateLimit(30), async (req, res) => {
  const q = String(req.query.q || '').trim().slice(0, 60);
  if (q.length < 2) {
    res.json({ results: [] });
    return;
  }
  try {
    const url = new URL('https://geocoding-api.open-meteo.com/v1/search');
    url.searchParams.set('name', q);
    url.searchParams.set('count', '6');
    url.searchParams.set('language', 'en');
    url.searchParams.set('format', 'json');
    const resp = await fetch(url.toString(), { signal: AbortSignal.timeout(6000) });
    if (!resp.ok) throw new Error('Geocoding failed');
    const json = (await resp.json()) as {
      results?: Array<{
        name: string;
        admin1?: string;
        country?: string;
        latitude: number;
        longitude: number;
      }>;
    };
    const results: CitySearchResult[] = (json.results || []).map((r) => ({
      name: r.name,
      admin1: r.admin1,
      country: r.country,
      latitude: r.latitude,
      longitude: r.longitude,
    }));
    res.json({ results });
  } catch {
    res.status(503).json({ error: 'City lookup temporarily unavailable.' });
  }
});

// ---------------------------------------------------------------------------
// YouTube Data API v3 (chart=mostPopular, regionCode=IN)
// ---------------------------------------------------------------------------

app.get('/api/youtube/trending', rateLimit(30), async (req, res) => {
  const regionCode = String(req.query.region || 'IN').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 2) || 'IN';
  const cacheKey = `yt:${regionCode}`;
  const cached = youtubeCache.get(cacheKey);
  if (req.query.refresh !== '1' && cached && cached.expiresAt > Date.now()) {
    res.json({
      videos: cached.value.videos,
      dataMode: cached.value.dataMode === 'live' ? 'cached' : cached.value.dataMode,
      fetchedAt: cached.value.fetchedAt,
    });
    return;
  }

  if (!YOUTUBE_API_KEY) {
    res.json({
      videos: DEMO_YOUTUBE_VIDEOS,
      dataMode: 'demo' as DataMode,
      fetchedAt: new Date().toISOString(),
    });
    return;
  }

  try {
    const url = new URL('https://www.googleapis.com/youtube/v3/videos');
    url.searchParams.set('part', 'snippet,statistics');
    url.searchParams.set('chart', 'mostPopular');
    url.searchParams.set('regionCode', regionCode);
    url.searchParams.set('maxResults', '8');
    url.searchParams.set('key', YOUTUBE_API_KEY);

    const resp = await fetch(url.toString(), { signal: AbortSignal.timeout(8000) });
    if (!resp.ok) throw new Error('YouTube unavailable');

    const json = (await resp.json()) as {
      items?: Array<{
        id: string;
        snippet?: {
          title?: string;
          channelTitle?: string;
          publishedAt?: string;
          thumbnails?: {
            high?: { url?: string };
            medium?: { url?: string };
          };
        };
        statistics?: { viewCount?: string };
      }>;
    };

    const fetchedAt = new Date().toISOString();
    const videos: YouTubeVideo[] = (json.items || [])
      .filter((item) => item.id && item.snippet?.title)
      .map((item) => ({
        videoId: item.id,
        title: item.snippet!.title!,
        channelName: item.snippet?.channelTitle || 'YouTube Channel',
        thumbnailUrl: item.snippet?.thumbnails?.high?.url || item.snippet?.thumbnails?.medium?.url,
        viewCount: item.statistics?.viewCount ? Number(item.statistics.viewCount) : undefined,
        videoUrl: `https://www.youtube.com/watch?v=${encodeURIComponent(item.id)}`,
        category: regionCode === 'IN' ? 'Trending India' : `Trending ${regionCode}`,
        publishedAt: item.snippet?.publishedAt || fetchedAt,
        fetchedAt,
        dataMode: 'live',
      }));

    youtubeCache.set(cacheKey, {
      value: { videos, dataMode: 'live', fetchedAt },
      expiresAt: Date.now() + 30 * 60_000,
      updatedAt: fetchedAt,
    });
    res.json({ videos, dataMode: 'live', fetchedAt });
  } catch {
    res.json({
      videos: DEMO_YOUTUBE_VIDEOS,
      dataMode: 'demo' as DataMode,
      fetchedAt: new Date().toISOString(),
    });
  }
});

// ---------------------------------------------------------------------------
// Server-side Gemini AI Summarization & Translation (Interactions API)
// ---------------------------------------------------------------------------

app.post('/api/ai/summarize', rateLimit(20), async (req, res) => {
  const { articleId, title, description, sourceName, length } = req.body as {
    articleId?: string;
    title?: string;
    description?: string;
    sourceName?: string;
    length?: SummaryLength;
  };

  if (!title || typeof title !== 'string' || title.trim().length < 5) {
    res.status(400).json({ error: 'Valid article title is required.' });
    return;
  }

  const targetLength: SummaryLength =
    length === 'short' || length === 'detailed' ? length : 'standard';
  const sentenceGuide =
    targetLength === 'short'
      ? 'exactly 2 concise sentences'
      : targetLength === 'detailed'
      ? '5 to 7 clear factual sentences'
      : '3 to 4 concise sentences';

  const cacheKey = `${articleId || title.slice(0, 40)}:${targetLength}`;
  const cached = summaryCache.get(cacheKey);
  if (cached) {
    res.json({ ...cached, cached: true });
    return;
  }

  if (!ai) {
    res.status(503).json({
      error: 'Gemini AI summarization is not configured yet. Add GEMINI_API_KEY in Settings > Secrets to enable live bilingual summaries.',
      code: 'GEMINI_NOT_CONFIGURED',
    });
    return;
  }

  try {
    const prompt = [
      `Summarize this news item neutrally and accurately in both English and Hindi (${sentenceGuide} each).`,
      'Preserve all concrete names, dates, and numbers. Do not invent facts or claim verification.',
      `Publisher: ${String(sourceName || 'Unknown').slice(0, 80)}`,
      `Headline: ${title.slice(0, 300)}`,
      `Excerpt: ${String(description || '').slice(0, 1800)}`,
    ].join('\n');

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: prompt,
      system_instruction:
        'You are a careful, factual bilingual news editor producing calm summaries in English and natural Hindi (Devanagari). Never sensationalize or fabricate details not present in the provided excerpt.',
      generation_config: { thinking_level: 'low' },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            headline: { type: 'string', description: 'Concise factual English headline' },
            englishSummary: { type: 'string', description: 'Factual English summary' },
            hindiSummary: { type: 'string', description: 'Accurate natural Hindi summary in Devanagari' },
          },
          required: ['headline', 'englishSummary', 'hindiSummary'],
        },
      },
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) throw new Error('Empty model response');
    const parsed = JSON.parse(rawText) as {
      headline: string;
      englishSummary: string;
      hindiSummary: string;
    };

    const result = {
      headline: parsed.headline,
      englishSummary: parsed.englishSummary,
      hindiSummary: parsed.hindiSummary,
      updatedAt: new Date().toISOString(),
    };
    summaryCache.set(cacheKey, result);
    res.json({ ...result, cached: false });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unable to generate AI summary.';
    res.status(502).json({
      error: msg.includes('403') || msg.includes('API_KEY')
        ? 'Gemini API key was rejected. Please verify GEMINI_API_KEY in Settings > Secrets.'
        : msg.includes('429')
        ? 'Daily Gemini API limit reached. Please try again later.'
        : 'Unable to generate summary right now. Showing original excerpt.',
    });
  }
});

// ---------------------------------------------------------------------------
// Notification scheduler preferences
// ---------------------------------------------------------------------------

app.post('/api/notifications/schedule', rateLimit(15), (req, res) => {
  const { enabled, morningTime, timezone, briefingTitle } = req.body as {
    enabled?: boolean;
    morningTime?: string;
    timezone?: string;
    briefingTitle?: string;
  };
  const entry: NotificationLogEntry = {
    id: `notif-${Date.now()}`,
    notificationType: 'morning_briefing',
    title: String(briefingTitle || 'NEWS BUDDY AI – Morning Briefing').slice(0, 120),
    message: `Scheduled daily at ${String(morningTime || '07:00').slice(0, 8)} (${String(timezone || 'Asia/Kolkata').slice(0, 40)}).`,
    scheduledAt: new Date().toISOString(),
    deliveryStatus: enabled
      ? FIREBASE_CLIENT_CONFIGURED
        ? 'queued_fcm'
        : 'requires_fcm_setup'
      : 'disabled',
  };
  notificationLogs.unshift(entry);
  if (notificationLogs.length > 30) notificationLogs.length = 30;

  res.json({
    ok: true,
    entry,
    message: FIREBASE_CLIENT_CONFIGURED
      ? 'Preferences saved. Server Cloud Functions + FCM sender are required for background device push.'
      : 'Preferences saved locally. Connect Firebase Cloud Messaging to enable background push delivery.',
  });
});

// Return JSON 404 for any unknown API endpoint (prevents SPA HTML fallback)
app.all('/api/*', (_req, res) => {
  res.status(404).json({ error: 'API route not found.' });
});

// ---------------------------------------------------------------------------
// Static & Vite Dev Middleware
// ---------------------------------------------------------------------------

async function startServer() {
  if (!IS_PROD) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NEWS BUDDY AI server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
