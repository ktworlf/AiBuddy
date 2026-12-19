import { useEffect, useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import type { Language, NewsArticle, NewsCategory } from '../types/news';
import { CATEGORY_LABELS, UI_TEXT } from '../utils/i18n';
import { filterArticles } from '../utils/newsLogic';
import { ArticleCard } from './ArticleCard';

const ALL_CATEGORIES: NewsCategory[] = [
  'India',
  'World',
  'Technology',
  'AI',
  'Business',
  'Sports',
  'Science',
  'Education',
  'Entertainment',
  'Environment',
];

interface ExploreViewProps {
  articles: NewsArticle[];
  savedArticles: NewsArticle[];
  savedIds: Set<string>;
  readIds?: Set<string>;
  language: Language;
  initialSavedOnly?: boolean;
  initialQuery?: string;
  onReadMore: (article: NewsArticle) => void;
  onToggleSave: (article: NewsArticle) => void;
  onListen: (article: NewsArticle) => void;
  onShare?: (article: NewsArticle) => void;
}

export function ExploreView({
  articles,
  savedArticles,
  savedIds,
  readIds,
  language,
  initialSavedOnly = false,
  initialQuery = '',
  onReadMore,
  onToggleSave,
  onListen,
  onShare,
}: ExploreViewProps) {
  const t = UI_TEXT[language];
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState<NewsCategory | 'All'>('All');
  const [country, setCountry] = useState<'ALL' | 'IN' | 'GLOBAL'>('ALL');
  const [sortBy, setSortBy] = useState<'latest' | 'popular'>('latest');
  const [savedOnly, setSavedOnly] = useState(initialSavedOnly);
  const [visibleCount, setVisibleCount] = useState(6);

  useEffect(() => {
    if (initialQuery) {
      setQuery(initialQuery);
      setCategory('All');
      setSavedOnly(false);
      setVisibleCount(6);
    }
  }, [initialQuery]);

  const sourceList = savedOnly ? savedArticles : articles;

  const results = useMemo(
    () =>
      filterArticles(sourceList, {
        category,
        query,
        country,
        sortBy,
      }),
    [sourceList, category, query, country, sortBy]
  );

  const visible = results.slice(0, visibleCount);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-2 sm:pt-4 pb-10 space-y-6">
      {/* Header */}
      <div className="space-y-1 max-w-2xl">
        <h1 className="font-sans text-[28px] sm:text-[36px] leading-[1.06] font-extrabold tracking-[-0.035em] text-[#111113] dark:text-[#F5F5F7]">
          {t.exploreTitle}
        </h1>
        <p className="text-[14px] text-[#63636A] dark:text-[#9A9AA2]">
          {t.exploreSubtitle}
        </p>
      </div>

      {/* Search & Controls */}
      <div className="editorial-card rounded-[24px] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#63636A] dark:text-[#9A9AA2]"
              aria-hidden="true"
            />
            <label htmlFor="explore-search-input" className="sr-only">
              {t.searchPlaceholder}
            </label>
            <input
              id="explore-search-input"
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisibleCount(6);
              }}
              placeholder={t.searchPlaceholder}
              className="min-h-[44px] w-full rounded-xl border editorial-rule bg-white/80 pl-10 pr-10 text-sm text-[#111113] placeholder:text-[#63636A] focus-visible:outline-2 focus-visible:outline-[#1E3A8A] dark:bg-[#1C1C22]/70 dark:text-[#F5F5F7] dark:placeholder:text-[#9A9AA2]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#63636A] hover:bg-black/5 dark:text-[#9A9AA2] dark:hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Country filter */}
            <label htmlFor="explore-country" className="sr-only">
              Region
            </label>
            <select
              id="explore-country"
              value={country}
              onChange={(e) => {
                setCountry(e.target.value as 'ALL' | 'IN' | 'GLOBAL');
                setVisibleCount(6);
              }}
              className="liquid-glass-pill min-h-[44px] rounded-xl px-3 text-xs font-medium text-[#111113] dark:text-[#F5F5F7] cursor-pointer"
            >
              <option value="ALL">{t.allCountries}</option>
              <option value="IN">{t.indiaOnly}</option>
              <option value="GLOBAL">{t.globalOnly}</option>
            </select>

            {/* Sort segmented toggle */}
            <div className="liquid-glass-pill flex rounded-xl p-1">
              <button
                type="button"
                onClick={() => setSortBy('latest')}
                className={`min-h-[36px] rounded-lg px-3 text-xs font-semibold transition-all whitespace-nowrap ${
                  sortBy === 'latest'
                    ? 'bg-[#111113] text-white shadow-sm dark:bg-[#F5F5F7] dark:text-[#111113]'
                    : 'text-[#63636A] hover:text-[#111113] dark:text-[#9A9AA2] dark:hover:text-white'
                }`}
              >
                {t.latest}
              </button>
              <button
                type="button"
                onClick={() => setSortBy('popular')}
                className={`min-h-[36px] rounded-lg px-3 text-xs font-semibold transition-all whitespace-nowrap ${
                  sortBy === 'popular'
                    ? 'bg-[#111113] text-white shadow-sm dark:bg-[#F5F5F7] dark:text-[#111113]'
                    : 'text-[#63636A] hover:text-[#111113] dark:text-[#9A9AA2] dark:hover:text-white'
                }`}
              >
                {t.popular}
              </button>
            </div>

            {/* Saved toggle */}
            <button
              type="button"
              onClick={() => {
                setSavedOnly((v) => !v);
                setVisibleCount(6);
              }}
              aria-pressed={savedOnly}
              className={`min-h-[44px] rounded-xl px-3.5 text-xs font-semibold transition-all whitespace-nowrap tabular-nums ${
                savedOnly
                  ? 'border border-[#1E3A8A] bg-[#1E3A8A] text-white shadow-sm dark:border-[#60A5FA] dark:bg-[#3B82F6] dark:text-[#0B1120]'
                  : 'liquid-glass-pill text-[#111113] hover:opacity-90 dark:text-[#F5F5F7]'
              }`}
            >
              {t.savedOnly} ({savedIds.size})
            </button>
          </div>
        </div>

        {/* 10 Category horizontal filter rail */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1" role="tablist" aria-label="Categories">
          <button
            type="button"
            role="tab"
            aria-selected={category === 'All'}
            onClick={() => {
              setCategory('All');
              setVisibleCount(6);
            }}
            className={`min-h-[36px] rounded-full px-3.5 text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
              category === 'All'
                ? 'bg-[#111113] text-white shadow-sm dark:bg-[#F5F5F7] dark:text-[#111113]'
                : 'text-[#63636A] hover:bg-black/5 hover:text-[#111113] dark:text-[#9A9AA2] dark:hover:bg-white/10 dark:hover:text-white'
            }`}
          >
            {t.allCategories}
          </button>
          {ALL_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={category === cat}
              onClick={() => {
                setCategory(cat);
                setVisibleCount(6);
              }}
              className={`min-h-[36px] rounded-full px-3.5 text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                category === cat
                  ? 'bg-[#111113] text-white shadow-sm dark:bg-[#F5F5F7] dark:text-[#111113]'
                  : 'text-[#63636A] hover:bg-black/5 hover:text-[#111113] dark:text-[#9A9AA2] dark:hover:bg-white/10 dark:hover:text-white'
              }`}
            >
              {CATEGORY_LABELS[cat][language]}
            </button>
          ))}
        </div>
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between text-xs text-[#63636A] dark:text-[#9A9AA2] tabular-nums">
        <span>
          {results.length}{' '}
          {language === 'hi' ? 'खबरें मिलीं' : results.length === 1 ? 'story found' : 'stories found'}
          {savedOnly && (
            <>
              <span className="mx-1.5" aria-hidden="true">·</span>
              {t.cachedLabel}
            </>
          )}
        </span>
      </div>

      {/* Results grid */}
      {visible.length === 0 ? (
        <div className="editorial-card rounded-[22px] py-14 px-6 text-center space-y-2">
          <p className="font-serif text-lg font-medium text-[#111113] dark:text-[#F5F5F7]">
            {savedOnly ? t.emptySaved : t.noResults}
          </p>
        </div>
      ) : (
        <>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visible.map((article) => (
              <ArticleCard
                key={article.id}
                article={article}
                language={language}
                isSaved={savedIds.has(article.id)}
                isRead={readIds?.has(article.id)}
                onReadMore={onReadMore}
                onToggleSave={onToggleSave}
                onListen={onListen}
                onShare={onShare}
              />
            ))}
          </div>

          {visibleCount < results.length && (
            <div className="flex justify-center pt-4">
              <button
                type="button"
                onClick={() => setVisibleCount((n) => n + 6)}
                className="liquid-glass-pill min-h-[44px] rounded-full px-6 text-sm font-semibold text-[#111113] transition-opacity hover:opacity-85 dark:text-[#F5F5F7]"
              >
                {t.loadMore}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
