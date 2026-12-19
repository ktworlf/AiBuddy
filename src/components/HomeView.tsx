import { useMemo, useState } from 'react';
import { Bookmark, CheckCheck, CheckCircle2, CloudSun, Flame, Headphones, Info, RefreshCw } from 'lucide-react';
import type {
  BriefingConfig,
  DataMode,
  Language,
  NewsArticle,
  WeatherData,
  YouTubeVideo,
} from '../types/news';
import { UI_TEXT } from '../utils/i18n';
import { ArticleCard } from './ArticleCard';
import { WeatherStrip } from './WeatherStrip';
import { YouTubeSection } from './YouTubeSection';

type QuickFeed = 'forYou' | 'india' | 'world' | 'tech' | 'business' | 'sports' | 'unread';

interface HomeViewProps {
  articles: NewsArticle[];
  savedIds: Set<string>;
  readIds: Set<string>;
  language: Language;
  newsDataMode: DataMode;
  newsNotice: string | null;
  briefingConfig: BriefingConfig;
  refreshing: boolean;
  weather: WeatherData | null;
  weatherLoading: boolean;
  weatherError: string | null;
  youtubeVideos: YouTubeVideo[];
  youtubeDataMode: DataMode;
  youtubeFetchedAt: string;
  onReadMore: (article: NewsArticle) => void;
  onToggleSave: (article: NewsArticle) => void;
  onListen: (article: NewsArticle) => void;
  onShare: (article: NewsArticle) => void;
  onRefreshNews: () => void;
  onStartBriefingRadio: () => void;
  onRefreshWeather: () => void;
  onSelectCity: (city: { name: string; latitude: number; longitude: number; country?: string }) => void;
  onRequestLocation: () => void;
  onOpenSaved: () => void;
  onMarkAllRead?: () => void;
  onExploreTopic?: (topic: string) => void;
}

export function HomeView({
  articles,
  savedIds,
  readIds,
  language,
  newsDataMode,
  briefingConfig,
  refreshing,
  weather,
  weatherLoading,
  weatherError,
  youtubeVideos,
  youtubeDataMode,
  youtubeFetchedAt,
  onReadMore,
  onToggleSave,
  onListen,
  onShare,
  onRefreshNews,
  onStartBriefingRadio,
  onRefreshWeather,
  onSelectCity,
  onRequestLocation,
  onOpenSaved,
  onMarkAllRead,
  onExploreTopic,
}: HomeViewProps) {
  const t = UI_TEXT[language];
  const [quickFeed, setQuickFeed] = useState<QuickFeed>('forYou');

  const dateString = new Date().toLocaleDateString(
    language === 'hi' ? 'hi-IN' : 'en-IN',
    { month: 'long', day: 'numeric' }
  );

  const quickTabs: { id: QuickFeed; label: string }[] = [
    { id: 'forYou', label: language === 'hi' ? 'आपके लिए' : 'Top Picks' },
    { id: 'india', label: language === 'hi' ? 'भारत' : 'India' },
    { id: 'world', label: language === 'hi' ? 'दुनिया' : 'World' },
    { id: 'tech', label: language === 'hi' ? 'टेक & AI' : 'Tech & AI' },
    { id: 'business', label: language === 'hi' ? 'व्यापार' : 'Business' },
    { id: 'sports', label: language === 'hi' ? 'खेल' : 'Sports' },
    { id: 'unread', label: language === 'hi' ? 'अपठित' : 'Unread' },
  ];

  const filteredForTab = useMemo(() => {
    switch (quickFeed) {
      case 'india':
        return articles.filter((a) => a.category === 'India' || a.country === 'IN');
      case 'world':
        return articles.filter(
          (a) => a.category === 'World' || a.category === 'Environment' || a.country === 'GLOBAL'
        );
      case 'tech':
        return articles.filter(
          (a) => a.category === 'AI' || a.category === 'Technology' || a.category === 'Science'
        );
      case 'business':
        return articles.filter((a) => a.category === 'Business');
      case 'sports':
        return articles.filter((a) => a.category === 'Sports');
      case 'unread':
        return articles.filter((a) => !readIds.has(a.id));
      default:
        return articles;
    }
  }, [articles, quickFeed, readIds]);

  const lead = articles[0] || null;
  const secondaryTiles = articles.slice(1, 3);
  const topStackList = articles.slice(3, 8);
  const nonLead = articles.slice(1);
  const indiaStories = nonLead
    .filter((a) => a.category === 'India' || a.country === 'IN')
    .slice(0, Math.max(2, Math.min(4, briefingConfig.indiaCount)));
  const worldStories = nonLead
    .filter((a) => a.category === 'World' || a.category === 'Environment' || a.country === 'GLOBAL')
    .slice(0, Math.max(2, Math.min(4, briefingConfig.worldCount)));
  const techStories = articles
    .filter((a) => a.category === 'AI' || a.category === 'Technology' || a.category === 'Science')
    .slice(0, Math.max(2, briefingConfig.techCount));
  const bizSportsStories = [
    ...articles.filter((a) => a.category === 'Business').slice(0, briefingConfig.businessCount),
    ...articles.filter((a) => a.category === 'Sports').slice(0, briefingConfig.sportsCount),
  ];

  const unreadCount = articles.filter((a) => !readIds.has(a.id)).length;
  const readCount = Math.max(0, articles.length - unreadCount);
  const progressPct = articles.length > 0 ? Math.round((readCount / articles.length) * 100) : 0;

  const trendingTopics: { label: string; query: string }[] = [
    { label: language === 'hi' ? 'AI और चिप्स' : 'AI', query: 'AI' },
    { label: language === 'hi' ? 'ISRO अंतरिक्ष' : 'ISRO', query: 'ISRO' },
    { label: language === 'hi' ? 'अर्थव्यवस्था' : 'Economy', query: 'RBI' },
    { label: language === 'hi' ? 'क्रिकेट' : 'Cricket', query: 'cricket' },
    { label: language === 'hi' ? 'जलवायु' : 'Climate', query: 'climate' },
    { label: language === 'hi' ? 'डिजिटल इंडिया' : 'India Tech', query: 'India' },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-2 sm:pt-4 pb-8 space-y-5 sm:space-y-6">
      {/* Publication masthead: bold title + large muted date */}
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-0.5">
          <h1 className="font-sans text-[28px] sm:text-[36px] leading-[1.06] font-extrabold tracking-[-0.035em] text-[#111113] dark:text-[#F5F5F7]">
            {language === 'hi' ? 'आज की खबरें' : 'Today'}
          </h1>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-sans text-[22px] sm:text-[26px] leading-[1.1] font-bold tracking-[-0.03em] text-[#8E8E93] dark:text-[#71717A]">
              {dateString}
            </span>
            {weather && (
              <a
                href="#weather-briefing"
                className="inline-flex items-center gap-1 rounded-full liquid-glass-pill px-2.5 py-0.5 text-[11px] font-semibold tabular-nums text-[#3F3F46] hover:opacity-80 dark:text-[#D4D4D8]"
              >
                <CloudSun className="h-3.5 w-3.5 text-[#1E3A8A] dark:text-[#60A5FA]" aria-hidden="true" />
                <span>{weather.temperature}°</span>
                <span className="hidden xs:inline">{weather.city}</span>
              </a>
            )}
            {articles.length > 0 && (
              <span
                className="inline-flex items-center gap-1.5 rounded-full liquid-glass-pill px-2.5 py-0.5 text-[11px] font-semibold tabular-nums text-[#3F3F46] dark:text-[#D4D4D8]"
                title={language === 'hi' ? 'आज की पढ़ाई प्रगति' : 'Daily briefing progress'}
              >
                <span className="relative h-1.5 w-10 overflow-hidden rounded-full bg-black/10 dark:bg-white/15">
                  <span
                    className="absolute inset-y-0 left-0 rounded-full bg-[#BE123C] transition-all duration-300 dark:bg-[#FB7185]"
                    style={{ width: `${progressPct}%` }}
                  />
                </span>
                <span>
                  {readCount}/{articles.length}{' '}
                  {language === 'hi' ? 'पढ़ीं' : 'read'}
                </span>
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onStartBriefingRadio}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#111113] px-4 text-xs font-semibold text-white shadow-xs transition-transform active:scale-95 hover:bg-[#27272A] dark:bg-white dark:text-[#111113] whitespace-nowrap"
          >
            <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{language === 'hi' ? 'सुनें' : 'Play Briefing'}</span>
          </button>

          <button
            type="button"
            onClick={onRefreshNews}
            disabled={refreshing}
            aria-label={language === 'hi' ? 'खबरें ताज़ा करें' : 'Refresh news'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full liquid-glass-pill text-[#111113] transition-transform active:scale-95 disabled:opacity-50 dark:text-[#F5F5F7]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onOpenSaved}
            aria-label={`${t.saved} (${savedIds.size})`}
            className="inline-flex h-9 items-center gap-1.5 rounded-full liquid-glass-pill px-3 text-xs font-semibold text-[#111113] transition-transform active:scale-95 dark:text-[#F5F5F7] whitespace-nowrap"
          >
            <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="tabular-nums">{savedIds.size}</span>
          </button>
        </div>
      </section>

      {/* Clean category navigation pill rail */}
      <div
        role="tablist"
        aria-label={language === 'hi' ? 'त्वरित श्रेणियां' : 'Quick feed filters'}
        className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5"
      >
        {quickTabs.map((tab) => {
          const active = quickFeed === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setQuickFeed(tab.id)}
              className={`inline-flex h-8.5 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[12px] font-semibold transition-all whitespace-nowrap ${
                active
                  ? 'bg-[#111113] text-white shadow-xs dark:bg-[#F5F5F7] dark:text-[#111113]'
                  : 'liquid-glass-pill text-[#3F3F46] hover:text-[#111113] dark:text-[#D4D4D8] dark:hover:text-white'
              }`}
            >
              <span>{tab.label}</span>
              {tab.id === 'unread' && unreadCount > 0 && (
                <span
                  className={`tabular-nums text-[10.5px] ${
                    active ? 'opacity-75' : 'text-[#BE123C] dark:text-[#FB7185]'
                  }`}
                >
                  {unreadCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Compact Trending Topics jump strip */}
      {onExploreTopic && (
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar text-[11.5px]">
          <span className="inline-flex items-center gap-1 font-bold uppercase tracking-[0.06em] text-[#BE123C] shrink-0 dark:text-[#FB7185]">
            <Flame className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{language === 'hi' ? 'ट्रेंडिंग' : 'Trending'}</span>
          </span>
          {trendingTopics.map((topic) => (
            <button
              key={topic.query}
              type="button"
              onClick={() => onExploreTopic(topic.query)}
              className="shrink-0 rounded-full px-2.5 py-1 font-medium text-[#52525B] transition-colors hover:bg-black/5 hover:text-[#111113] dark:text-[#A1A1AA] dark:hover:bg-white/10 dark:hover:text-white whitespace-nowrap"
            >
              #{topic.label}
            </button>
          ))}
          {onMarkAllRead && unreadCount > 0 && (
            <button
              type="button"
              onClick={onMarkAllRead}
              className="ml-auto shrink-0 inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-semibold text-[#1E3A8A] transition-colors hover:bg-[#1E3A8A]/8 dark:text-[#60A5FA] dark:hover:bg-[#60A5FA]/12 whitespace-nowrap"
            >
              <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{language === 'hi' ? 'सभी पढ़ा चिह्नित करें' : 'Mark all read'}</span>
            </button>
          )}
        </div>
      )}

      {/* Filtered feed view when a quick category / Unread is selected */}
      {quickFeed !== 'forYou' ? (
        <section className="editorial-card rounded-[26px] px-4 sm:px-6 py-2">
          {filteredForTab.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-14 text-center gap-2">
              <CheckCircle2 className="h-7 w-7 text-[#BE123C] dark:text-[#FB7185]" aria-hidden="true" />
              <p className="font-serif text-lg font-semibold text-[#111113] dark:text-[#F5F5F7]">
                {quickFeed === 'unread'
                  ? language === 'hi'
                    ? 'आप सभी खबरें पढ़ चुके हैं!'
                    : "You're all caught up!"
                  : t.noResults}
              </p>
              <button
                type="button"
                onClick={() => setQuickFeed('forYou')}
                className="mt-1 text-xs font-semibold text-[#BE123C] hover:underline dark:text-[#FB7185]"
              >
                {language === 'hi' ? 'आपके लिए पर लौटें' : 'Back to Top Picks'}
              </button>
            </div>
          ) : (
            <div className="flex flex-col">
              {filteredForTab.map((article) => (
                <ArticleCard
                  key={`qf-${article.id}`}
                  article={article}
                  language={language}
                  isSaved={savedIds.has(article.id)}
                  isRead={readIds.has(article.id)}
                  variant="compact"
                  onReadMore={onReadMore}
                  onToggleSave={onToggleSave}
                  onListen={onListen}
                  onShare={onShare}
                />
              ))}
            </div>
          )}
        </section>
      ) : (
        <div className="space-y-8">
          {/* TOP STORIES — Commanding featured hero + 2-column visual tiles + horizontal stack */}
          {lead && (
            <section aria-labelledby="top-stories-heading" className="space-y-3.5">
              <div className="flex items-baseline justify-between">
                <h2
                  id="top-stories-heading"
                  className="font-sans text-[22px] sm:text-[24px] font-extrabold tracking-[-0.03em] text-[#BE123C] dark:text-[#FB7185]"
                >
                  {t.topStories}
                </h2>
                {newsDataMode === 'demo' && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#63636A] dark:text-[#9A9AA2]">
                    <Info className="h-3 w-3" aria-hidden="true" />
                    {t.demoLabel}
                  </span>
                )}
              </div>

              <div className="grid gap-5 lg:grid-cols-12 items-start">
                {/* Left: Large Featured News Image + Editorial Headline */}
                <div className="lg:col-span-7 space-y-4">
                  <ArticleCard
                    article={lead}
                    language={language}
                    isSaved={savedIds.has(lead.id)}
                    isRead={readIds.has(lead.id)}
                    variant="lead"
                    onReadMore={onReadMore}
                    onToggleSave={onToggleSave}
                    onListen={onListen}
                    onShare={onShare}
                  />

                  {/* 2-column compact visual story cards directly underneath hero (Apple News rhythm!) */}
                  {secondaryTiles.length > 0 && (
                    <div className="grid grid-cols-2 gap-3.5 sm:gap-4">
                      {secondaryTiles.map((article) => (
                        <ArticleCard
                          key={`tile-${article.id}`}
                          article={article}
                          language={language}
                          isSaved={savedIds.has(article.id)}
                          isRead={readIds.has(article.id)}
                          variant="tile"
                          onReadMore={onReadMore}
                          onToggleSave={onToggleSave}
                          onListen={onListen}
                          onShare={onShare}
                        />
                      ))}
                    </div>
                  )}
                </div>

                {/* Right: Sleek editorial horizontal cards stack */}
                <aside className="editorial-card lg:col-span-5 rounded-[26px] px-4 sm:px-5 pt-4 pb-1">
                  <h3 className="font-sans text-[12px] font-bold uppercase tracking-[0.06em] text-[#63636A] pb-2.5 border-b editorial-rule dark:text-[#9A9AA2]">
                    {language === 'hi' ? 'और प्रमुख खबरें' : 'More Headlines'}
                  </h3>
                  <div className="flex flex-col">
                    {topStackList.map((article) => (
                      <ArticleCard
                        key={article.id}
                        article={article}
                        language={language}
                        isSaved={savedIds.has(article.id)}
                        isRead={readIds.has(article.id)}
                        variant="compact"
                        onReadMore={onReadMore}
                        onToggleSave={onToggleSave}
                        onListen={onListen}
                        onShare={onShare}
                      />
                    ))}
                  </div>
                </aside>
              </div>
            </section>
          )}

          {/* Weather Briefing Strip nestled cleanly beneath Top Stories */}
          <div id="weather-briefing">
            <WeatherStrip
              weather={weather}
              loading={weatherLoading}
              error={weatherError}
              language={language}
              onRefresh={onRefreshWeather}
              onSelectCity={onSelectCity}
              onRequestLocation={onRequestLocation}
            />
          </div>

          {/* India & World clean grouped editorial cards */}
          <section className="grid gap-5 lg:grid-cols-2">
            {indiaStories.length > 0 && (
              <div className="editorial-card rounded-[26px] px-4 sm:px-5 pt-4 pb-1">
                <div className="flex items-baseline justify-between pb-2.5 border-b editorial-rule">
                  <h2 className="font-sans text-[19px] font-extrabold tracking-[-0.025em] text-[#111113] dark:text-[#F5F5F7]">
                    {t.indiaNews}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setQuickFeed('india')}
                    className="text-xs font-semibold text-[#BE123C] hover:underline dark:text-[#FB7185]"
                  >
                    {language === 'hi' ? 'सभी देखें' : 'See all'}
                  </button>
                </div>
                <div className="flex flex-col">
                  {indiaStories.map((article) => (
                    <ArticleCard
                      key={`in-${article.id}`}
                      article={article}
                      language={language}
                      isSaved={savedIds.has(article.id)}
                      isRead={readIds.has(article.id)}
                      variant="compact"
                      onReadMore={onReadMore}
                      onToggleSave={onToggleSave}
                      onListen={onListen}
                      onShare={onShare}
                    />
                  ))}
                </div>
              </div>
            )}

            {worldStories.length > 0 && (
              <div className="editorial-card rounded-[26px] px-4 sm:px-5 pt-4 pb-1">
                <div className="flex items-baseline justify-between pb-2.5 border-b editorial-rule">
                  <h2 className="font-sans text-[19px] font-extrabold tracking-[-0.025em] text-[#111113] dark:text-[#F5F5F7]">
                    {t.worldNews}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setQuickFeed('world')}
                    className="text-xs font-semibold text-[#BE123C] hover:underline dark:text-[#FB7185]"
                  >
                    {language === 'hi' ? 'सभी देखें' : 'See all'}
                  </button>
                </div>
                <div className="flex flex-col">
                  {worldStories.map((article) => (
                    <ArticleCard
                      key={`world-${article.id}`}
                      article={article}
                      language={language}
                      isSaved={savedIds.has(article.id)}
                      isRead={readIds.has(article.id)}
                      variant="compact"
                      onReadMore={onReadMore}
                      onToggleSave={onToggleSave}
                      onListen={onListen}
                      onShare={onShare}
                    />
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Tech & AI + Business & Sports grouped cards */}
          <section className="grid gap-5 lg:grid-cols-2">
            {techStories.length > 0 && (
              <div className="editorial-card rounded-[26px] px-4 sm:px-5 pt-4 pb-1">
                <div className="flex items-baseline justify-between pb-2.5 border-b editorial-rule">
                  <h2 className="font-sans text-[19px] font-extrabold tracking-[-0.025em] text-[#111113] dark:text-[#F5F5F7]">
                    {t.techAndAi}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setQuickFeed('tech')}
                    className="text-xs font-semibold text-[#BE123C] hover:underline dark:text-[#FB7185]"
                  >
                    {language === 'hi' ? 'सभी देखें' : 'See all'}
                  </button>
                </div>
                <div className="flex flex-col">
                  {techStories.map((article) => (
                    <ArticleCard
                      key={`tech-${article.id}`}
                      article={article}
                      language={language}
                      isSaved={savedIds.has(article.id)}
                      isRead={readIds.has(article.id)}
                      variant="compact"
                      onReadMore={onReadMore}
                      onToggleSave={onToggleSave}
                      onListen={onListen}
                      onShare={onShare}
                    />
                  ))}
                </div>
              </div>
            )}

            {bizSportsStories.length > 0 && (
              <div className="editorial-card rounded-[26px] px-4 sm:px-5 pt-4 pb-1">
                <div className="flex items-baseline justify-between pb-2.5 border-b editorial-rule">
                  <h2 className="font-sans text-[19px] font-extrabold tracking-[-0.025em] text-[#111113] dark:text-[#F5F5F7]">
                    {language === 'hi' ? 'व्यापार और खेल' : 'Business & Sports'}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setQuickFeed('business')}
                    className="text-xs font-semibold text-[#BE123C] hover:underline dark:text-[#FB7185]"
                  >
                    {language === 'hi' ? 'सभी देखें' : 'See all'}
                  </button>
                </div>
                <div className="flex flex-col">
                  {bizSportsStories.map((article) => (
                    <ArticleCard
                      key={`bs-${article.id}`}
                      article={article}
                      language={language}
                      isSaved={savedIds.has(article.id)}
                      isRead={readIds.has(article.id)}
                      variant="compact"
                      onReadMore={onReadMore}
                      onToggleSave={onToggleSave}
                      onListen={onListen}
                      onShare={onShare}
                    />
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* YouTube Trending India */}
          <YouTubeSection
            videos={youtubeVideos}
            dataMode={youtubeDataMode}
            fetchedAt={youtubeFetchedAt}
            language={language}
          />
        </div>
      )}
    </div>
  );
}
