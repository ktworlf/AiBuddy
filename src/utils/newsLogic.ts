import type {
  ArticleSourceRef,
  Language,
  NewsArticle,
  NewsCategory,
  NotificationPreferences,
  StoryCluster,
} from '../types/news';

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'of', 'in', 'on', 'at', 'to', 'for', 'and', 'or', 'is', 'are',
  'was', 'were', 'be', 'by', 'with', 'from', 'as', 'that', 'this', 'it', 'its',
  'new', 'after', 'over', 'into', 'about', 'amid', 'says', 'said', 'will',
]);

/**
 * Normalizes a headline for duplicate comparison by removing punctuation,
 * lowering case, and stripping high-frequency filler tokens.
 */
export function normalizeHeadline(headline: string): string {
  return headline
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter((token) => token.length > 1 && !STOP_WORDS.has(token))
    .join(' ')
    .trim();
}

/**
 * Computes token Jaccard similarity (0..1) between two headlines.
 */
export function headlineSimilarity(a: string, b: string): number {
  const normA = normalizeHeadline(a);
  const normB = normalizeHeadline(b);
  if (!normA || !normB) return 0;
  if (normA === normB) return 1;

  const setA = new Set(normA.split(' '));
  const setB = new Set(normB.split(' '));

  let intersection = 0;
  for (const token of setA) {
    if (setB.has(token)) intersection += 1;
  }
  const union = new Set([...setA, ...setB]).size;
  return union === 0 ? 0 : intersection / union;
}

/**
 * Groups articles that cover the same event without deleting independent
 * reporting from other publishers.
 */
export function clusterDuplicateStories(
  articles: NewsArticle[],
  similarityThreshold = 0.45
): StoryCluster[] {
  const clusters: StoryCluster[] = [];

  for (const article of articles) {
    let matchedCluster: StoryCluster | undefined;

    for (const cluster of clusters) {
      const sameGroupId =
        Boolean(article.storyGroupId) &&
        article.storyGroupId === cluster.storyGroupId;
      const sameUrl =
        article.sourceUrl &&
        cluster.sources.some((s) => s.url === article.sourceUrl);
      const similar =
        headlineSimilarity(article.title, cluster.lead.title) >=
        similarityThreshold;

      if (sameGroupId || sameUrl || similar) {
        matchedCluster = cluster;
        break;
      }
    }

    if (matchedCluster) {
      const existingNames = new Set(
        matchedCluster.sources.map((s) => `${s.name}|${s.url}`)
      );

      const candidates: ArticleSourceRef[] = [
        {
          name: article.sourceName,
          url: article.sourceUrl,
          publishedAt: article.publishedAt,
        },
        ...(article.relatedSources || []),
      ];

      for (const ref of candidates) {
        const key = `${ref.name}|${ref.url}`;
        if (!existingNames.has(key)) {
          existingNames.add(key);
          matchedCluster.sources.push(ref);
        }
      }

      matchedCluster.relatedCount = matchedCluster.sources.length;
      if (article.importanceScore > matchedCluster.lead.importanceScore) {
        matchedCluster.lead = {
          ...article,
          relatedSources: [...matchedCluster.sources],
        };
      } else {
        matchedCluster.lead = {
          ...matchedCluster.lead,
          relatedSources: [...matchedCluster.sources],
        };
      }
    } else {
      const initialSources: ArticleSourceRef[] = [];
      const seen = new Set<string>();
      for (const ref of [
        {
          name: article.sourceName,
          url: article.sourceUrl,
          publishedAt: article.publishedAt,
        },
        ...(article.relatedSources || []),
      ]) {
        const key = `${ref.name}|${ref.url}`;
        if (!seen.has(key)) {
          seen.add(key);
          initialSources.push(ref);
        }
      }
      clusters.push({
        storyGroupId: article.storyGroupId || article.id,
        lead: { ...article, relatedSources: initialSources },
        relatedCount: initialSources.length,
        sources: initialSources,
      });
    }
  }

  return clusters;
}

/**
 * Ranks stories based on user interests while ensuring breaking news
 * is never suppressed below routine stories.
 */
export function rankByInterests(
  articles: NewsArticle[],
  interests: NewsCategory[]
): NewsArticle[] {
  const interestSet = new Set(interests);
  return [...articles].sort((a, b) => {
    const breakA = a.isBreaking ? 100 : 0;
    const breakB = b.isBreaking ? 100 : 0;
    const boostA = interestSet.has(a.category) ? 2.5 : 0;
    const boostB = interestSet.has(b.category) ? 2.5 : 0;

    const scoreA = breakA + a.importanceScore + boostA;
    const scoreB = breakB + b.importanceScore + boostB;
    if (scoreB !== scoreA) return scoreB - scoreA;
    return Date.parse(b.publishedAt) - Date.parse(a.publishedAt);
  });
}

export interface ArticleFilterOptions {
  category?: NewsCategory | 'All';
  query?: string;
  country?: 'ALL' | 'IN' | 'GLOBAL';
  sortBy?: 'latest' | 'popular';
}

export function filterArticles(
  articles: NewsArticle[],
  options: ArticleFilterOptions
): NewsArticle[] {
  const q = (options.query || '').trim().toLowerCase();

  const filtered = articles.filter((article) => {
    if (options.category && options.category !== 'All' && article.category !== options.category) {
      return false;
    }
    if (options.country && options.country !== 'ALL' && article.country !== options.country) {
      return false;
    }
    if (q) {
      const hay = [
        article.title,
        article.titleHi,
        article.description,
        article.englishSummary,
        article.hindiSummary,
        article.sourceName,
        article.category,
        article.subCategory || '',
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (options.sortBy === 'popular') {
    return [...filtered].sort(
      (a, b) =>
        b.importanceScore + (b.relatedSources?.length || 0) * 0.5 -
        (a.importanceScore + (a.relatedSources?.length || 0) * 0.5)
    );
  }

  return [...filtered].sort(
    (a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt)
  );
}

/**
 * Validates that dynamic external links strictly use http: or https: schemes.
 */
export function isSafeHttpUrl(rawUrl: string | undefined): boolean {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Checks if a story should trigger a breaking alert based on user settings
 * and duplicate-alert prevention.
 */
export function shouldSendNotification(
  article: NewsArticle,
  prefs: NotificationPreferences,
  sentIds: Set<string>
): boolean {
  if (!prefs.enabled || !prefs.breakingAlerts) return false;
  if (!article.isBreaking) return false;
  if (article.importanceScore < 8) return false;
  if (sentIds.has(article.id) || sentIds.has(article.storyGroupId)) return false;
  if (
    prefs.alertCategories.length > 0 &&
    !prefs.alertCategories.includes(article.category)
  ) {
    return false;
  }
  return true;
}

export function formatRelativeTime(isoDate: string, lang: Language): string {
  const ts = Date.parse(isoDate);
  if (Number.isNaN(ts)) return lang === 'hi' ? 'अभी' : 'Just now';

  const diffMin = Math.max(1, Math.round((Date.now() - ts) / 60000));
  if (diffMin < 60) {
    return lang === 'hi' ? `${diffMin} मि. पहले` : `${diffMin}m ago`;
  }
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) {
    return lang === 'hi' ? `${diffHr} घं. पहले` : `${diffHr}h ago`;
  }
  const diffDay = Math.round(diffHr / 24);
  return lang === 'hi' ? `${diffDay} दिन पहले` : `${diffDay}d ago`;
}

export function formatViewCount(views: number | undefined, lang: Language): string {
  if (views === undefined || Number.isNaN(views)) return '';
  if (views >= 1_000_000) {
    const val = (views / 1_000_000).toFixed(1).replace(/\.0$/, '');
    return lang === 'hi' ? `${val}M व्यूज़` : `${val}M views`;
  }
  if (views >= 1_000) {
    const val = (views / 1_000).toFixed(0);
    return lang === 'hi' ? `${val}K व्यूज़` : `${val}K views`;
  }
  return lang === 'hi' ? `${views} व्यूज़` : `${views} views`;
}

export function getGreeting(lang: Language, hour: number = new Date().getHours()): string {
  if (hour < 12) {
    return lang === 'hi'
      ? 'सुप्रभात! आज की जरूरी खबरें तैयार हैं।'
      : 'Good Morning! Your daily briefing is ready.';
  }
  if (hour < 17) {
    return lang === 'hi'
      ? 'नमस्कार! दोपहर की मुख्य खबरें पढ़ें।'
      : 'Good Afternoon! Here are today’s key updates.';
  }
  return lang === 'hi'
    ? 'शुभ संध्या! दिन भर की खास खबरों का सार।'
    : 'Good Evening! Catch up on today’s top stories.';
}

export function weatherCodeToLabel(code: number): { en: string; hi: string } {
  if (code === 0) return { en: 'Clear sky', hi: 'साफ़ आसमान' };
  if (code === 1 || code === 2) return { en: 'Partly cloudy', hi: 'आंशिक बादल' };
  if (code === 3) return { en: 'Overcast', hi: 'घने बादल' };
  if (code === 45 || code === 48) return { en: 'Mist & fog', hi: 'कोहरा' };
  if (code >= 51 && code <= 57) return { en: 'Light drizzle', hi: 'हल्की बूंदाबांदी' };
  if (code >= 61 && code <= 67) return { en: 'Rain', hi: 'बारिश' };
  if (code >= 71 && code <= 77) return { en: 'Snowfall', hi: 'बर्फबारी' };
  if (code >= 80 && code <= 82) return { en: 'Rain showers', hi: 'तेज़ बौछारें' };
  if (code >= 95) return { en: 'Thunderstorm', hi: 'आंधी-तूफ़ान' };
  return { en: 'Fair weather', hi: 'सामान्य मौसम' };
}
