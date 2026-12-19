import { useCallback, useEffect, useMemo, useState } from 'react';
import { WifiOff, X, Bookmark } from 'lucide-react';
import type {
  DataMode,
  Language,
  NavTab,
  NewsArticle,
  UserPreferences,
  WeatherData,
  YouTubeVideo,
} from './types/news';
import { DEFAULT_PREFERENCES, DEMO_ARTICLES, DEMO_YOUTUBE_VIDEOS } from './data/demoData';
import {
  cacheWeatherOffline,
  clearOfflineCache,
  getAllSavedArticles,
  getCachedValue,
  loadPreferences,
  loadSentAlertIds,
  removeSavedArticle,
  saveArticleOffline,
  savePreferences,
  saveSentAlertIds,
  setCachedValue,
} from './utils/offlineStore';
import { isFirebaseConfigured, syncPreferencesToFirestore } from './utils/firebaseClient';
import { isSafeHttpUrl, rankByInterests, shouldSendNotification } from './utils/newsLogic';
import { UI_TEXT } from './utils/i18n';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { useSpeechRadio } from './hooks/useSpeechRadio';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { MiniPlayer } from './components/MiniPlayer';
import { HomeView } from './components/HomeView';
import { ExploreView } from './components/ExploreView';
import { ListenView } from './components/ListenView';
import { SettingsView } from './components/SettingsView';
import { ArticleModal } from './components/ArticleModal';
import { NotificationDrawer } from './components/NotificationDrawer';

const READ_IDS_KEY = 'news_buddy_read_ids_v1';

function loadReadIds(): Set<string> {
  try {
    const raw = localStorage.getItem(READ_IDS_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return new Set(parsed.filter((v): v is string => typeof v === 'string'));
  } catch {
    // ignore storage errors
  }
  return new Set();
}

function persistReadIds(ids: Set<string>) {
  try {
    localStorage.setItem(READ_IDS_KEY, JSON.stringify([...ids].slice(-300)));
  } catch {
    // ignore storage errors
  }
}

function getSessionId(): string {
  try {
    const key = 'news_buddy_anon_sid';
    let id = localStorage.getItem(key);
    if (!id) {
      id = `nb-${Math.random().toString(36).slice(2, 12)}`;
      localStorage.setItem(key, id);
    }
    return id;
  } catch {
    return 'nb-local';
  }
}

export default function App() {
  const isOnline = useOnlineStatus();
  const [preferences, setPreferences] = useState<UserPreferences>(() =>
    loadPreferences(DEFAULT_PREFERENCES)
  );
  const [activeTab, setActiveTab] = useState<NavTab>('home');

  const [articles, setArticles] = useState<NewsArticle[]>(DEMO_ARTICLES);
  const [newsDataMode, setNewsDataMode] = useState<DataMode>('demo');
  const [newsNotice, setNewsNotice] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const [savedArticles, setSavedArticles] = useState<NewsArticle[]>([]);
  const [readIds, setReadIds] = useState<Set<string>>(() => loadReadIds());
  const [exploreQuery, setExploreQuery] = useState<string>('');
  const [savedDrawerOpen, setSavedDrawerOpen] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [permissionState, setPermissionState] = useState<string>(() =>
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );

  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState<string | null>(null);

  const [youtubeVideos, setYoutubeVideos] = useState<YouTubeVideo[]>(DEMO_YOUTUBE_VIDEOS);
  const [youtubeDataMode, setYoutubeDataMode] = useState<DataMode>('demo');
  const [youtubeFetchedAt, setYoutubeFetchedAt] = useState<string>(new Date().toISOString());

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const firebaseConfigured = isFirebaseConfigured();
  const sessionId = useMemo(() => getSessionId(), []);
  const language: Language = preferences.language;
  const t = UI_TEXT[language];

  const savedIds = useMemo(() => new Set(savedArticles.map((a) => a.id)), [savedArticles]);

  const rankedArticles = useMemo(
    () => rankByInterests(articles, preferences.interests),
    [articles, preferences.interests]
  );

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((curr) => (curr === msg ? null : curr));
    }, 3000);
  }, []);

  // Sync light/dark theme + 3-mode glassStyle on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (preferences.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.dataset.glass = preferences.glassStyle || 'liquid';
    document.documentElement.lang = preferences.language;
    savePreferences(preferences);
  }, [preferences]);

  // Load saved articles from IndexedDB on mount
  useEffect(() => {
    getAllSavedArticles().then((items) => setSavedArticles(items));
  }, []);

  // Fetch news feed with offline cache fallback
  const fetchNews = useCallback(async (forceRefresh = false) => {
    try {
      const qs = forceRefresh ? 'category=All&country=ALL&refresh=1' : 'category=All&country=ALL';
      const resp = await fetch(`/api/news?${qs}`, {
        headers: { 'x-session-id': sessionId },
      });
      if (!resp.ok) throw new Error('News request failed');
      const json = (await resp.json()) as {
        articles: NewsArticle[];
        dataMode: DataMode;
        notice?: string;
      };
      if (json.articles && json.articles.length > 0) {
        setArticles(json.articles);
        setNewsDataMode(json.dataMode);
        setNewsNotice(json.notice || null);
        await setCachedValue('latest_news_feed', json.articles);
      }
    } catch {
      const cached = await getCachedValue<NewsArticle[]>('latest_news_feed');
      if (cached?.value?.length) {
        setArticles(cached.value.map((a) => ({ ...a, dataMode: 'cached' as DataMode })));
        setNewsDataMode('cached');
        setNewsNotice('Showing previously cached information.');
      } else {
        setNewsDataMode('demo');
        setNewsNotice('News is temporarily unavailable. Showing sample edition.');
      }
    }
  }, [sessionId]);

  // Fetch live Open-Meteo weather
  const fetchWeather = useCallback(async (city: UserPreferences['selectedCity'], forceRefresh = false) => {
    setWeatherLoading(true);
    setWeatherError(null);
    try {
      const url = new URL('/api/weather', window.location.origin);
      url.searchParams.set('lat', String(city.latitude));
      url.searchParams.set('lon', String(city.longitude));
      url.searchParams.set('city', city.name);
      if (city.country) url.searchParams.set('country', city.country);
      if (forceRefresh) url.searchParams.set('refresh', '1');

      const resp = await fetch(url.toString(), { headers: { 'x-session-id': sessionId } });
      if (!resp.ok) throw new Error('Weather unavailable');
      const json = (await resp.json()) as WeatherData;
      setWeather(json);
      await cacheWeatherOffline(json);
    } catch {
      const cached = await getCachedValue<WeatherData>(`weather:${city.name.toLowerCase()}`);
      if (cached?.value) {
        setWeather({ ...cached.value, dataMode: 'cached' });
      } else {
        setWeatherError(
          language === 'hi'
            ? 'मौसम जानकारी अभी उपलब्ध नहीं है।'
            : 'Weather is temporarily unavailable.'
        );
      }
    } finally {
      setWeatherLoading(false);
    }
  }, [sessionId, language]);

  // Fetch YouTube Trending India
  const fetchYouTube = useCallback(async (forceRefresh = false) => {
    try {
      const qs = forceRefresh ? 'region=IN&refresh=1' : 'region=IN';
      const resp = await fetch(`/api/youtube/trending?${qs}`, {
        headers: { 'x-session-id': sessionId },
      });
      if (!resp.ok) throw new Error('YouTube unavailable');
      const json = (await resp.json()) as {
        videos: YouTubeVideo[];
        dataMode: DataMode;
        fetchedAt: string;
      };
      if (json.videos?.length) {
        setYoutubeVideos(json.videos);
        setYoutubeDataMode(json.dataMode);
        setYoutubeFetchedAt(json.fetchedAt);
        await setCachedValue('yt_trending_in', json);
      }
    } catch {
      const cached = await getCachedValue<{
        videos: YouTubeVideo[];
        fetchedAt: string;
      }>('yt_trending_in');
      if (cached?.value?.videos?.length) {
        setYoutubeVideos(cached.value.videos);
        setYoutubeDataMode('cached');
        setYoutubeFetchedAt(cached.value.fetchedAt);
      }
    }
  }, [sessionId]);

  useEffect(() => {
    fetchNews();
    fetchYouTube();
  }, [fetchNews, fetchYouTube]);

  useEffect(() => {
    fetchWeather(preferences.selectedCity);
  }, [preferences.selectedCity, fetchWeather]);

  // Deduplicated breaking news check
  useEffect(() => {
    if (!preferences.notifications.enabled || permissionState !== 'granted') return;
    const sentIds = loadSentAlertIds();
    const eligible = rankedArticles.filter((a) =>
      shouldSendNotification(a, preferences.notifications, sentIds)
    );
    if (eligible.length === 0) return;
    const top = eligible[0];
    sentIds.add(top.id);
    sentIds.add(top.storyGroupId);
    saveSentAlertIds(sentIds);
    try {
      new Notification('NEWS BUDDY AI — Breaking', {
        body: language === 'hi' ? top.titleHi || top.title : top.title,
        icon: '/pwa-192x192.png',
      });
    } catch {
      // Notification constructor blocked in restricted contexts
    }
  }, [rankedArticles, preferences.notifications, permissionState, language]);

  const radio = useSpeechRadio(
    rankedArticles,
    preferences.audio.voiceLang,
    preferences.audio.rate,
    preferences.audio.readSummaries
  );

  const handleUpdatePreferences = useCallback(
    (next: UserPreferences) => {
      setPreferences(next);
      if (firebaseConfigured) {
        syncPreferencesToFirestore(sessionId, next).catch(() => {});
      }
    },
    [firebaseConfigured, sessionId]
  );

  const handleOpenArticle = useCallback((article: NewsArticle) => {
    setSelectedArticle(article);
    setReadIds((prev) => {
      if (prev.has(article.id)) return prev;
      const next = new Set(prev);
      next.add(article.id);
      persistReadIds(next);
      return next;
    });
  }, []);

  const handleMarkAllRead = useCallback(() => {
    const next = new Set(readIds);
    rankedArticles.forEach((a) => next.add(a.id));
    setReadIds(next);
    persistReadIds(next);
    showToast(language === 'hi' ? 'सभी खबरें पढ़ी हुई चिह्नित।' : 'All stories marked as read.');
  }, [readIds, rankedArticles, showToast, language]);

  const handleClearReadHistory = useCallback(() => {
    const empty = new Set<string>();
    setReadIds(empty);
    persistReadIds(empty);
  }, []);

  const handleExploreTopic = useCallback((topic: string) => {
    setExploreQuery(topic);
    setActiveTab('explore');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const selectedArticleIdx = useMemo(() => {
    if (!selectedArticle) return -1;
    return rankedArticles.findIndex((a) => a.id === selectedArticle.id);
  }, [selectedArticle, rankedArticles]);

  const handleNavigateArticle = useCallback(
    (direction: 'prev' | 'next') => {
      if (selectedArticleIdx < 0) return;
      const nextIdx = direction === 'prev' ? selectedArticleIdx - 1 : selectedArticleIdx + 1;
      if (nextIdx >= 0 && nextIdx < rankedArticles.length) {
        handleOpenArticle(rankedArticles[nextIdx]);
      }
    },
    [selectedArticleIdx, rankedArticles, handleOpenArticle]
  );

  const handleRefreshAll = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([
        fetchNews(true),
        fetchWeather(preferences.selectedCity, true),
        fetchYouTube(true),
      ]);
      showToast(language === 'hi' ? 'खबरें ताज़ा कर दी गईं।' : 'Feed updated.');
    } finally {
      setRefreshing(false);
    }
  }, [fetchNews, fetchWeather, fetchYouTube, preferences.selectedCity, showToast, language]);

  const handleShare = useCallback(
    async (article: NewsArticle) => {
      const title = language === 'hi' ? article.titleHi || article.title : article.title;
      const url = isSafeHttpUrl(article.sourceUrl) ? article.sourceUrl : window.location.href;
      try {
        if (typeof navigator.share === 'function') {
          await navigator.share({ title, text: title, url });
          return;
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
      }
      try {
        await navigator.clipboard.writeText(`${title}\n${url}`);
        showToast(language === 'hi' ? 'लिंक कॉपी किया गया।' : 'Link copied.');
      } catch {
        showToast(language === 'hi' ? 'लिंक कॉपी नहीं हो सका।' : 'Unable to copy link.');
      }
    },
    [language, showToast]
  );

  const handleToggleSave = useCallback(
    async (article: NewsArticle) => {
      if (savedIds.has(article.id)) {
        await removeSavedArticle(article.id);
        setSavedArticles((prev) => prev.filter((a) => a.id !== article.id));
        showToast(language === 'hi' ? 'बुकमार्क हटाया गया।' : 'Removed from saved stories.');
      } else {
        await saveArticleOffline(article);
        setSavedArticles((prev) => [article, ...prev.filter((a) => a.id !== article.id)]);
        showToast(
          language === 'hi'
            ? 'ऑफ़लाइन पढ़ने के लिए सहेजा गया।'
            : 'Saved for offline reading.'
        );
      }
    },
    [savedIds, showToast, language]
  );

  const handleListenArticle = useCallback(
    (article: NewsArticle) => {
      const idx = rankedArticles.findIndex((a) => a.id === article.id);
      setActiveTab('listen');
      setSelectedArticle(null);
      if (idx >= 0) radio.play(idx);
    },
    [rankedArticles, radio]
  );

  const handleStartBriefingRadio = useCallback(() => {
    if (rankedArticles.length > 0) {
      radio.play(0);
    }
  }, [rankedArticles.length, radio]);

  const handleUpdateArticleSummary = useCallback(
    (articleId: string, payload: { englishSummary: string; hindiSummary: string }) => {
      setArticles((prev) =>
        prev.map((a) =>
          a.id === articleId
            ? { ...a, englishSummary: payload.englishSummary, hindiSummary: payload.hindiSummary }
            : a
        )
      );
      setSelectedArticle((curr) =>
        curr && curr.id === articleId
          ? { ...curr, englishSummary: payload.englishSummary, hindiSummary: payload.hindiSummary }
          : curr
      );
    },
    []
  );

  const handleRequestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      showToast(
        language === 'hi'
          ? 'इस डिवाइस पर लोकेशन सेवा उपलब्ध नहीं है।'
          : 'Geolocation is not supported on this browser.'
      );
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        handleUpdatePreferences({
          ...preferences,
          selectedCity: {
            name: language === 'hi' ? 'मेरा स्थान' : 'My Location',
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          },
        });
      },
      () => {
        showToast(
          language === 'hi'
            ? 'लोकेशन अनुमति अस्वीकार की गई। कृपया शहर चुनें।'
            : 'Location permission denied. Select a city manually.'
        );
      },
      { timeout: 6000, enableHighAccuracy: false }
    );
  }, [preferences, handleUpdatePreferences, showToast, language]);

  const handleRequestNotificationPermission = useCallback(async () => {
    if (typeof Notification === 'undefined') {
      setPermissionState('unsupported');
      return;
    }
    const perm = await Notification.requestPermission();
    setPermissionState(perm);
    if (perm === 'granted') {
      handleUpdatePreferences({
        ...preferences,
        notifications: { ...preferences.notifications, enabled: true },
      });
      showToast(
        language === 'hi' ? 'सूचना अनुमति सक्षम हुई।' : 'Notification permission granted.'
      );
    }
  }, [preferences, handleUpdatePreferences, showToast, language]);

  const handleSaveNotificationSchedule = useCallback(async (): Promise<string> => {
    try {
      const resp = await fetch('/api/notifications/schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          enabled: preferences.notifications.enabled,
          morningTime: preferences.notifications.morningTime,
          timezone: preferences.notifications.timezone,
          briefingTitle: 'NEWS BUDDY AI – Morning Briefing',
        }),
      });
      const json = (await resp.json()) as { message?: string };
      return json.message || 'Notification preferences updated.';
    } catch {
      return 'Preferences saved locally. Unable to reach scheduler endpoint right now.';
    }
  }, [preferences.notifications]);

  const unreadAlertsCount = useMemo(
    () => rankedArticles.filter((a) => a.isBreaking).length,
    [rankedArticles]
  );

  const miniPlayerActive = (radio.isPlaying || radio.isPaused) && activeTab !== 'listen';

  return (
    <div className="nb-canvas min-h-screen bg-[#F2F2F7] text-[#000000] dark:bg-[#000000] dark:text-[#FFFFFF] flex flex-col">
      <Header
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        language={language}
        onToggleLanguage={() =>
          handleUpdatePreferences({
            ...preferences,
            language: language === 'en' ? 'hi' : 'en',
            audio: { ...preferences.audio, voiceLang: language === 'en' ? 'hi' : 'en' },
          })
        }
        theme={preferences.theme}
        onToggleTheme={() =>
          handleUpdatePreferences({
            ...preferences,
            theme: preferences.theme === 'dark' ? 'light' : 'dark',
          })
        }
        onOpenNotifications={() => setNotificationsOpen(true)}
        unreadAlertsCount={unreadAlertsCount}
      />

      {!isOnline && (
        <div
          role="status"
          className="flex items-center justify-center gap-2 border-b border-[#92400E]/20 bg-[#FEF3C7] px-4 py-2 text-xs font-medium text-[#78350F] dark:bg-[#2E220E] dark:text-[#FCD34D]"
        >
          <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.offlineBanner}</span>
        </div>
      )}

      <main className={`flex-1 ${miniPlayerActive ? 'pb-36 md:pb-24' : 'pb-24 md:pb-12'}`}>
        {activeTab === 'home' ? (
          <HomeView
            articles={rankedArticles}
            savedIds={savedIds}
            readIds={readIds}
            language={language}
            newsDataMode={newsDataMode}
            newsNotice={newsNotice}
            briefingConfig={preferences.briefingConfig}
            refreshing={refreshing}
            weather={weather}
            weatherLoading={weatherLoading}
            weatherError={weatherError}
            youtubeVideos={youtubeVideos}
            youtubeDataMode={youtubeDataMode}
            youtubeFetchedAt={youtubeFetchedAt}
            onReadMore={handleOpenArticle}
            onToggleSave={handleToggleSave}
            onListen={handleListenArticle}
            onShare={handleShare}
            onRefreshNews={handleRefreshAll}
            onStartBriefingRadio={handleStartBriefingRadio}
            onRefreshWeather={() => fetchWeather(preferences.selectedCity, true)}
            onSelectCity={(city) =>
              handleUpdatePreferences({ ...preferences, selectedCity: city })
            }
            onRequestLocation={handleRequestLocation}
            onOpenSaved={() => setSavedDrawerOpen(true)}
            onMarkAllRead={handleMarkAllRead}
            onExploreTopic={handleExploreTopic}
          />
        ) : activeTab === 'explore' ? (
          <ExploreView
            articles={rankedArticles}
            savedArticles={savedArticles}
            savedIds={savedIds}
            readIds={readIds}
            language={language}
            initialQuery={exploreQuery}
            onReadMore={handleOpenArticle}
            onToggleSave={handleToggleSave}
            onListen={handleListenArticle}
            onShare={handleShare}
          />
        ) : activeTab === 'listen' ? (
          <ListenView
            queue={rankedArticles}
            language={language}
            voiceLang={preferences.audio.voiceLang}
            rate={preferences.audio.rate}
            supported={radio.supported}
            isPlaying={radio.isPlaying}
            isPaused={radio.isPaused}
            currentIndex={radio.currentIndex}
            progress={radio.progress}
            currentArticle={radio.currentArticle}
            onPlay={radio.play}
            onPause={radio.pause}
            onResume={radio.resume}
            onStop={radio.stop}
            onNext={radio.next}
            onPrevious={radio.previous}
            onChangeVoiceLang={(voiceLang) =>
              handleUpdatePreferences({
                ...preferences,
                audio: { ...preferences.audio, voiceLang },
              })
            }
            onChangeRate={(rate) =>
              handleUpdatePreferences({
                ...preferences,
                audio: { ...preferences.audio, rate },
              })
            }
          />
        ) : (
          <SettingsView
            preferences={preferences}
            savedCount={savedArticles.length}
            readCount={readIds.size}
            firebaseConfigured={firebaseConfigured}
            onUpdate={handleUpdatePreferences}
            onReset={() => handleUpdatePreferences(DEFAULT_PREFERENCES)}
            onClearCache={clearOfflineCache}
            onClearReadHistory={handleClearReadHistory}
            onSaveNotificationSchedule={handleSaveNotificationSchedule}
          />
        )}
      </main>

      <footer className="hidden md:block border-t border-[#E6E8EC] py-7 mt-auto dark:border-[#24272D]">
        <div className="mx-auto max-w-6xl px-6 lg:px-8 flex items-center justify-between text-xs text-[#6B7280] dark:text-[#9CA3AF]">
          <span>
            <strong className="font-serif font-semibold text-[#111827] dark:text-[#F3F4F6]">
              {t.brand}
            </strong>
            <span className="mx-2" aria-hidden="true">·</span>
            {t.tagline}
          </span>
          <span>Weather by Open-Meteo · Source-transparent journalism</span>
        </div>
      </footer>

      {/* Floating MiniPlayer (only visible when playing/paused outside Listen tab) */}
      {miniPlayerActive && (
        <MiniPlayer
          article={radio.currentArticle}
          language={language}
          isPlaying={radio.isPlaying}
          isPaused={radio.isPaused}
          progress={radio.progress}
          onPause={radio.pause}
          onResume={radio.resume}
          onNext={radio.next}
          onStop={radio.stop}
          onOpenListen={() => {
            setActiveTab('listen');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {/* Compact floating mobile bottom nav */}
      <BottomNav
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        language={language}
      />

      {/* Article Reader Modal */}
      <ArticleModal
        article={selectedArticle}
        language={language}
        isSaved={selectedArticle ? savedIds.has(selectedArticle.id) : false}
        onClose={() => setSelectedArticle(null)}
        onToggleSave={handleToggleSave}
        onListen={handleListenArticle}
        onShare={handleShare}
        onUpdateSummary={handleUpdateArticleSummary}
        hasPrev={selectedArticleIdx > 0}
        hasNext={selectedArticleIdx >= 0 && selectedArticleIdx < rankedArticles.length - 1}
        onNavigate={handleNavigateArticle}
      />

      {/* Notifications Drawer */}
      <NotificationDrawer
        open={notificationsOpen}
        language={language}
        articles={rankedArticles}
        prefs={preferences.notifications}
        permissionState={permissionState}
        onClose={() => setNotificationsOpen(false)}
        onRequestPermission={handleRequestNotificationPermission}
        onReadArticle={handleOpenArticle}
      />

      {/* Saved Offline Stories Drawer */}
      {savedDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="saved-drawer-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSavedDrawerOpen(false);
          }}
        >
          <div className="flex h-full w-full max-w-md flex-col border-l border-[#E6E8EC] bg-white shadow-2xl dark:border-[#24272D] dark:bg-[#17191D]">
            <div className="flex items-center justify-between border-b border-[#ECEEF2] px-5 py-4 dark:border-[#252830]">
              <div className="flex items-center gap-2">
                <Bookmark className="h-4 w-4 text-[#1E3A8A] dark:text-[#60A5FA]" aria-hidden="true" />
                <h2
                  id="saved-drawer-title"
                  className="font-serif text-lg font-semibold text-[#111827] dark:text-[#F3F4F6]"
                >
                  {t.savedDrawerTitle} ({savedArticles.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSavedDrawerOpen(false)}
                aria-label={t.close}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#4B5563] hover:bg-[#F3F4F6] dark:text-[#D1D5DB] dark:hover:bg-[#24272D]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-4">
              {savedArticles.length === 0 ? (
                <p className="text-sm leading-relaxed text-[#6B7280] dark:text-[#9CA3AF] py-8">
                  {t.emptySaved}
                </p>
              ) : (
                <ul className="divide-y divide-[#ECEEF2] dark:divide-[#252830]">
                  {savedArticles.map((item) => (
                    <li key={item.id} className="py-4 space-y-2">
                      <button
                        type="button"
                        onClick={() => {
                          handleOpenArticle(item);
                          setSavedDrawerOpen(false);
                        }}
                        className="text-left group"
                      >
                        <p className="font-serif text-[16px] font-semibold leading-snug text-[#111827] group-hover:text-[#1E3A8A] dark:text-[#F3F4F6] dark:group-hover:text-[#60A5FA]">
                          {language === 'hi' ? item.titleHi || item.title : item.title}
                        </p>
                      </button>
                      <div className="flex items-center justify-between text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                        <span>
                          {item.sourceName} · {t.cachedLabel}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleToggleSave(item)}
                          className="font-semibold text-[#B91C1C] hover:underline dark:text-[#FCA5A5]"
                        >
                          {language === 'hi' ? 'हटाएँ' : 'Remove'}
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Subtle transient feedback toast */}
      {toastMsg && (
        <div
          role="status"
          className={`fixed left-1/2 -translate-x-1/2 z-50 rounded-full bg-[#111827] px-4 py-2 text-xs font-medium text-white shadow-lg dark:bg-[#F3F4F6] dark:text-[#111827] ${
            miniPlayerActive ? 'bottom-[130px] md:bottom-20' : 'bottom-[70px] md:bottom-6'
          }`}
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
