import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clusterDuplicateStories,
  filterArticles,
  headlineSimilarity,
  isSafeHttpUrl,
  normalizeHeadline,
  rankByInterests,
  shouldSendNotification,
} from './newsLogic';
import type { NewsArticle, NotificationPreferences } from '../types/news';

function makeArticle(overrides: Partial<NewsArticle>): NewsArticle {
  return {
    id: overrides.id ?? 'a1',
    title: overrides.title ?? 'Default headline',
    titleHi: overrides.titleHi ?? 'डिफ़ॉल्ट शीर्षक',
    description: overrides.description ?? 'Description',
    englishSummary: overrides.englishSummary ?? 'English summary.',
    hindiSummary: overrides.hindiSummary ?? 'हिंदी सारांश।',
    sourceName: overrides.sourceName ?? 'Source A',
    sourceUrl: overrides.sourceUrl ?? 'https://example.com/story',
    category: overrides.category ?? 'India',
    country: overrides.country ?? 'IN',
    publishedAt: overrides.publishedAt ?? '2026-12-18T06:00:00Z',
    fetchedAt: overrides.fetchedAt ?? '2026-12-18T06:30:00Z',
    isBreaking: overrides.isBreaking ?? false,
    importanceScore: overrides.importanceScore ?? 5,
    verificationStatus: overrides.verificationStatus ?? 'attributed',
    storyGroupId: overrides.storyGroupId ?? 'g-default',
    relatedSources: overrides.relatedSources ?? [],
    dataMode: overrides.dataMode ?? 'demo',
    readTimeMinutes: overrides.readTimeMinutes ?? 2,
  };
}

test('normalizeHeadline strips punctuation and filler tokens', () => {
  assert.equal(
    normalizeHeadline('The Reserve Bank of India: Keeps Repo Rate Unchanged!'),
    'reserve bank india keeps repo rate unchanged'
  );
});

test('headlineSimilarity detects overlapping coverage', () => {
  const sim = headlineSimilarity(
    'ISRO launches next-generation weather satellite from Sriharikota',
    'Weather satellite launched by ISRO from Sriharikota'
  );
  assert.ok(sim >= 0.45, `Expected similarity >= 0.45, got ${sim}`);
});

test('clusterDuplicateStories groups related coverage without losing independent sources', () => {
  const articles = [
    makeArticle({
      id: '1',
      title: 'RBI holds policy repo rate steady amid cooling inflation',
      sourceName: 'Economic Chronicle',
      sourceUrl: 'https://example.com/rbi-1',
      storyGroupId: 'grp-rbi',
      importanceScore: 7,
    }),
    makeArticle({
      id: '2',
      title: 'RBI holds policy repo rate steady on cooling inflation data',
      sourceName: 'National Herald Daily',
      sourceUrl: 'https://example.org/rbi-2',
      storyGroupId: 'grp-rbi',
      importanceScore: 9,
    }),
    makeArticle({
      id: '3',
      title: 'European solar capacity reaches record high in winter quarter',
      sourceName: 'Global Desk',
      sourceUrl: 'https://example.net/solar-1',
      storyGroupId: 'grp-solar',
      importanceScore: 6,
    }),
  ];

  const clusters = clusterDuplicateStories(articles);
  assert.equal(clusters.length, 2);
  const rbiCluster = clusters.find((c) => c.storyGroupId === 'grp-rbi');
  assert.ok(rbiCluster);
  assert.equal(rbiCluster.relatedCount, 2);
  assert.equal(rbiCluster.lead.sourceName, 'National Herald Daily');
  assert.equal(rbiCluster.sources.length, 2);
});

test('rankByInterests boosts user preferences without hiding breaking news', () => {
  const articles = [
    makeArticle({ id: 'sports', category: 'Sports', importanceScore: 6, isBreaking: false }),
    makeArticle({ id: 'ai', category: 'AI', importanceScore: 6, isBreaking: false }),
    makeArticle({ id: 'brk', category: 'World', importanceScore: 5, isBreaking: true }),
  ];

  const ranked = rankByInterests(articles, ['AI']);
  assert.equal(ranked[0].id, 'brk');
  assert.equal(ranked[1].id, 'ai');
  assert.equal(ranked[2].id, 'sports');
});

test('filterArticles filters by category, country, and search query', () => {
  const articles = [
    makeArticle({ id: '1', title: 'Semiconductor fab expansion', category: 'Technology', country: 'IN' }),
    makeArticle({ id: '2', title: 'Global climate pact update', category: 'Environment', country: 'GLOBAL' }),
  ];
  const res = filterArticles(articles, { category: 'Technology', country: 'IN', query: 'semiconductor' });
  assert.equal(res.length, 1);
  assert.equal(res[0].id, '1');
});

test('isSafeHttpUrl rejects dangerous schemes and accepts http/https', () => {
  assert.equal(isSafeHttpUrl('https://news.example.com/article'), true);
  assert.equal(isSafeHttpUrl('http://news.example.com'), true);
  assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isSafeHttpUrl('not a url'), false);
});

test('shouldSendNotification prevents duplicates and ignores routine stories', () => {
  const prefs: NotificationPreferences = {
    enabled: true,
    morningTime: '07:00',
    breakingAlerts: true,
    alertFrequency: 'immediate',
    alertCategories: ['India', 'AI'],
    timezone: 'Asia/Kolkata',
  };
  const routine = makeArticle({ id: 'r1', category: 'India', isBreaking: false, importanceScore: 9 });
  const urgent = makeArticle({ id: 'u1', storyGroupId: 'grp-u1', category: 'AI', isBreaking: true, importanceScore: 9 });
  const wrongCat = makeArticle({ id: 'w1', category: 'Entertainment', isBreaking: true, importanceScore: 9 });

  assert.equal(shouldSendNotification(routine, prefs, new Set()), false);
  assert.equal(shouldSendNotification(wrongCat, prefs, new Set()), false);
  assert.equal(shouldSendNotification(urgent, prefs, new Set()), true);
  assert.equal(shouldSendNotification(urgent, prefs, new Set(['grp-u1'])), false);
});
