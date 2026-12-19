import type { Language, NewsCategory, VerificationStatus } from '../types/news';

export const CATEGORY_LABELS: Record<NewsCategory, { en: string; hi: string }> = {
  India: { en: 'India', hi: 'भारत' },
  World: { en: 'World', hi: 'दुनिया' },
  Technology: { en: 'Technology', hi: 'तकनीक' },
  AI: { en: 'Artificial Intelligence', hi: 'एआई' },
  Business: { en: 'Business', hi: 'व्यापार' },
  Sports: { en: 'Sports', hi: 'खेल' },
  Science: { en: 'Science', hi: 'विज्ञान' },
  Education: { en: 'Education', hi: 'शिक्षा' },
  Entertainment: { en: 'Entertainment', hi: 'मनोरंजन' },
  Environment: { en: 'Environment', hi: 'पर्यावरण' },
};

export const VERIFICATION_LABELS: Record<VerificationStatus, { en: string; hi: string }> = {
  confirmed: { en: 'Multi-source confirmed', hi: 'एकाधिक स्रोत पुष्टि' },
  attributed: { en: 'Publisher attributed', hi: 'प्रकाशक आधारित' },
  developing: { en: 'Developing story', hi: 'विकासशील खबर' },
  unverified: { en: 'Unverified report', hi: 'अपुष्ट रिपोर्ट' },
};

export const UI_TEXT: Record<Language, {
  brand: string;
  tagline: string;
  nav: { home: string; explore: string; listen: string; settings: string };
  morningBriefing: string;
  briefingSubtitle: string;
  topStories: string;
  indiaNews: string;
  worldNews: string;
  techAndAi: string;
  businessEconomy: string;
  sportsHighlights: string;
  youtubeTrending: string;
  readMore: string;
  save: string;
  saved: string;
  listenAction: string;
  sources: string;
  source: string;
  openOriginal: string;
  close: string;
  offlineBanner: string;
  demoNotice: string;
  liveLabel: string;
  cachedLabel: string;
  demoLabel: string;
  weatherTitle: string;
  humidity: string;
  wind: string;
  feelsLike: string;
  changeCity: string;
  useLocation: string;
  searchPlaceholder: string;
  exploreTitle: string;
  exploreSubtitle: string;
  allCategories: string;
  latest: string;
  popular: string;
  allCountries: string;
  indiaOnly: string;
  globalOnly: string;
  savedOnly: string;
  loadMore: string;
  noResults: string;
  listenTitle: string;
  listenSubtitle: string;
  play: string;
  pause: string;
  resume: string;
  stop: string;
  next: string;
  previous: string;
  voiceLabel: string;
  speedLabel: string;
  queueTitle: string;
  ttsUnsupported: string;
  notifications: string;
  breaking: string;
  fetchedAt: string;
  settingsTitle: string;
  settingsSubtitle: string;
  languageSection: string;
  appearanceSection: string;
  lightMode: string;
  darkMode: string;
  personalizationSection: string;
  resetPreferences: string;
  briefingConfigSection: string;
  notificationSection: string;
  weatherSection: string;
  audioSection: string;
  offlineSection: string;
  clearCache: string;
  privacySection: string;
  aboutSection: string;
  summaryLength: { short: string; standard: string; detailed: string };
  generateAiSummary: string;
  summarizing: string;
  savedDrawerTitle: string;
  emptySaved: string;
}> = {
  en: {
    brand: 'NEWS BUDDY AI',
    tagline: 'Stay informed. Save time. Understand more.',
    nav: { home: 'Home', explore: 'Explore', listen: 'Listen', settings: 'Settings' },
    morningBriefing: 'Daily Morning Briefing',
    briefingSubtitle: 'Curated summaries from India and around the world with transparent sourcing.',
    topStories: 'Top Stories',
    indiaNews: 'India News',
    worldNews: 'World News',
    techAndAi: 'Technology & AI',
    businessEconomy: 'Business & Economy',
    sportsHighlights: 'Sports Highlights',
    youtubeTrending: 'YouTube Trending · India',
    readMore: 'Read more',
    save: 'Save',
    saved: 'Saved',
    listenAction: 'Listen',
    sources: 'sources',
    source: 'source',
    openOriginal: 'Open original article',
    close: 'Close',
    offlineBanner: 'Offline mode — showing previously cached stories.',
    demoNotice: 'Sample edition is displayed until live news and video sources are connected on the server.',
    liveLabel: 'Live',
    cachedLabel: 'Cached',
    demoLabel: 'Sample edition',
    weatherTitle: 'Local Weather',
    humidity: 'Humidity',
    wind: 'Wind',
    feelsLike: 'Feels like',
    changeCity: 'Change city',
    useLocation: 'Use location',
    searchPlaceholder: 'Search headlines, topics, or publishers…',
    exploreTitle: 'Explore & Discover',
    exploreSubtitle: 'Search verified headlines, filter across ten topics, and inspect multi-source coverage.',
    allCategories: 'All topics',
    latest: 'Latest',
    popular: 'Most covered',
    allCountries: 'All regions',
    indiaOnly: 'India',
    globalOnly: 'World',
    savedOnly: 'Saved offline',
    loadMore: 'Load more stories',
    noResults: 'No matching stories found. Try adjusting your search or filters.',
    listenTitle: 'AI News Radio',
    listenSubtitle: 'Hands-free audio briefing powered by your browser’s speech synthesis in Hindi or English.',
    play: 'Play',
    pause: 'Pause',
    resume: 'Resume',
    stop: 'Stop',
    next: 'Next',
    previous: 'Previous',
    voiceLabel: 'Voice language',
    speedLabel: 'Speaking speed',
    queueTitle: 'Briefing queue',
    ttsUnsupported: 'Audio playback is not supported in this browser. You can still read full summaries in Home and Explore.',
    notifications: 'Alerts & Briefing',
    breaking: 'Breaking',
    fetchedAt: 'Updated',
    settingsTitle: 'Settings',
    settingsSubtitle: 'Customize your daily briefing, language, weather city, audio preferences, and offline storage.',
    languageSection: 'Language',
    appearanceSection: 'Reading Theme',
    lightMode: 'Paper light',
    darkMode: 'Ink dark',
    personalizationSection: 'Interests & Feed Ranking',
    resetPreferences: 'Reset defaults',
    briefingConfigSection: 'Morning Briefing Length',
    notificationSection: 'Notifications & Alerts',
    weatherSection: 'Weather Location',
    audioSection: 'Audio Radio Defaults',
    offlineSection: 'Offline Cache & Install',
    clearCache: 'Clear cached data',
    privacySection: 'Privacy Policy',
    aboutSection: 'About',
    summaryLength: { short: 'Short (2 sentences)', standard: 'Standard (3–4)', detailed: 'Detailed (5–7)' },
    generateAiSummary: 'Summarize with Gemini AI',
    summarizing: 'Generating summary…',
    savedDrawerTitle: 'Saved Stories',
    emptySaved: 'No saved articles yet. Bookmark any story to read its summary offline.',
  },
  hi: {
    brand: 'NEWS BUDDY AI',
    tagline: 'अपडेट रहें। समय बचाएँ। गहराई से समझें।',
    nav: { home: 'होम', explore: 'खोजें', listen: 'सुनें', settings: 'सेटिंग्स' },
    morningBriefing: 'दैनिक मॉर्निंग ब्रीफिंग',
    briefingSubtitle: 'पारदर्शी स्रोतों के साथ भारत और दुनिया की प्रमुख खबरों का संक्षिप्त सार।',
    topStories: 'प्रमुख खबरें',
    indiaNews: 'भारत समाचार',
    worldNews: 'दुनिया समाचार',
    techAndAi: 'तकनीक और एआई',
    businessEconomy: 'व्यापार और अर्थव्यवस्था',
    sportsHighlights: 'खेल समाचार',
    youtubeTrending: 'यूट्यूब ट्रेंडिंग · भारत',
    readMore: 'पूरी खबर पढ़ें',
    save: 'सहेजें',
    saved: 'सहेजा गया',
    listenAction: 'सुनें',
    sources: 'स्रोत',
    source: 'स्रोत',
    openOriginal: 'मूल लेख खोलें',
    close: 'बंद करें',
    offlineBanner: 'ऑफ़लाइन मोड — पहले से कैश की गई खबरें दिखाई जा रही हैं।',
    demoNotice: 'लाइव समाचार और वीडियो स्रोत कनेक्ट होने तक नमूना संस्करण दिखाया जा रहा है।',
    liveLabel: 'लाइव',
    cachedLabel: 'कैश्ड',
    demoLabel: 'नमूना संस्करण',
    weatherTitle: 'स्थानीय मौसम',
    humidity: 'नमी',
    wind: 'हवा',
    feelsLike: 'महसूस तापमान',
    changeCity: 'शहर बदलें',
    useLocation: 'मेरी लोकेशन',
    searchPlaceholder: 'शीर्षक, विषय या प्रकाशक खोजें…',
    exploreTitle: 'खोजें और जानें',
    exploreSubtitle: 'ताज़ा समाचार खोजें, दस श्रेणियों में फ़िल्टर करें और विभिन्न स्रोतों की कवरेज देखें।',
    allCategories: 'सभी विषय',
    latest: 'ताज़ा खबरें',
    popular: 'प्रमुख कवरेज',
    allCountries: 'सभी क्षेत्र',
    indiaOnly: 'भारत',
    globalOnly: 'दुनिया',
    savedOnly: 'ऑफ़लाइन सहेजी गई',
    loadMore: 'और खबरें लोड करें',
    noResults: 'कोई मिलती-जुलती खबर नहीं मिली। अपनी खोज या फ़िल्टर बदलकर देखें।',
    listenTitle: 'एआई न्यूज़ रेडियो',
    listenSubtitle: 'हिंदी या अंग्रेज़ी में ब्राउज़र वॉयस सिंथेसिस द्वारा हैंड्स-फ़्री ऑडियो समाचार।',
    play: 'चलाएँ',
    pause: 'रोकें',
    resume: 'जारी रखें',
    stop: 'बंद करें',
    next: 'अगली',
    previous: 'पिछली',
    voiceLabel: 'आवाज़ की भाषा',
    speedLabel: 'बोलने की गति',
    queueTitle: 'ब्रीफिंग सूची',
    ttsUnsupported: 'इस ब्राउज़र में ऑडियो प्लेबैक समर्थित नहीं है। आप होम और खोजें में सारांश पढ़ सकते हैं।',
    notifications: 'अलर्ट और ब्रीफिंग',
    breaking: 'ब्रेकिंग',
    fetchedAt: 'अपडेट समय',
    settingsTitle: 'सेटिंग्स',
    settingsSubtitle: 'अपनी दैनिक ब्रीफिंग, भाषा, शहर, ऑडियो और ऑफ़लाइन स्टोरेज को नियंत्रित करें।',
    languageSection: 'भाषा',
    appearanceSection: 'पढ़ने की थीम',
    lightMode: 'लाइट पेपर',
    darkMode: 'डार्क इंक',
    personalizationSection: 'रुचियां और फ़ीड प्राथमिकता',
    resetPreferences: 'डिफ़ॉल्ट रीसेट करें',
    briefingConfigSection: 'मॉर्निंग ब्रीफिंग संख्या',
    notificationSection: 'सूचनाएं और अलर्ट',
    weatherSection: 'मौसम स्थान',
    audioSection: 'ऑडियो रेडियो डिफ़ॉल्ट',
    offlineSection: 'ऑफ़लाइन कैश और इंस्टॉल',
    clearCache: 'कैश्ड डेटा साफ़ करें',
    privacySection: 'गोपनीयता नीति',
    aboutSection: 'परिचय',
    summaryLength: { short: 'संक्षिप्त (2 वाक्य)', standard: 'मानक (3–4 वाक्य)', detailed: 'विस्तृत (5–7 वाक्य)' },
    generateAiSummary: 'Gemini AI से सारांश बनाएँ',
    summarizing: 'सारांश बन रहा है…',
    savedDrawerTitle: 'सहेजी गई खबरें',
    emptySaved: 'अभी कोई लेख सहेजा नहीं गया है। ऑफ़लाइन पढ़ने के लिए किसी भी खबर को बुकमार्क करें।',
  },
};
