export type Language = 'en' | 'hi';

export type NavTab = 'home' | 'explore' | 'listen' | 'settings';

export type NewsCategory =
  | 'India'
  | 'World'
  | 'Technology'
  | 'AI'
  | 'Business'
  | 'Sports'
  | 'Science'
  | 'Education'
  | 'Entertainment'
  | 'Environment';

export type VerificationStatus = 'confirmed' | 'attributed' | 'developing' | 'unverified';

export type SummaryLength = 'short' | 'standard' | 'detailed';

export type DataMode = 'live' | 'cached' | 'demo';

export type GlassStyle = 'standard' | 'neutral' | 'liquid';

export interface ArticleSourceRef {
  name: string;
  url: string;
  publishedAt: string;
}

export interface NewsArticle {
  id: string;
  title: string;
  titleHi: string;
  description: string;
  englishSummary: string;
  hindiSummary: string;
  imageUrl?: string;
  sourceName: string;
  sourceUrl: string;
  category: NewsCategory;
  subCategory?: string;
  country: 'IN' | 'GLOBAL';
  publishedAt: string;
  fetchedAt: string;
  isBreaking?: boolean;
  importanceScore: number; // 1–10 internal ranking weight
  verificationStatus: VerificationStatus;
  storyGroupId: string;
  relatedSources: ArticleSourceRef[];
  dataMode: DataMode;
  readTimeMinutes: number;
}

export interface StoryCluster {
  storyGroupId: string;
  lead: NewsArticle;
  relatedCount: number;
  sources: ArticleSourceRef[];
}

export interface WeatherForecastDay {
  date: string;
  tempMax: number;
  tempMin: number;
  weatherCode: number;
  condition: string;
  conditionHi: string;
  precipitationProb: number;
}

export interface WeatherData {
  city: string;
  country?: string;
  latitude: number;
  longitude: number;
  temperature: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  weatherCode: number;
  condition: string;
  conditionHi: string;
  updatedAt: string;
  forecast: WeatherForecastDay[];
  dataMode: DataMode;
}

export interface CitySearchResult {
  name: string;
  admin1?: string;
  country?: string;
  latitude: number;
  longitude: number;
}

export interface YouTubeVideo {
  videoId: string;
  title: string;
  channelName: string;
  thumbnailUrl?: string;
  viewCount?: number;
  videoUrl: string;
  category: string;
  publishedAt: string;
  fetchedAt: string;
  dataMode: DataMode;
}

export interface BriefingConfig {
  indiaCount: number;
  worldCount: number;
  techCount: number;
  businessCount: number;
  sportsCount: number;
}

export interface NotificationPreferences {
  enabled: boolean;
  morningTime: string; // "07:00"
  breakingAlerts: boolean;
  alertFrequency: 'immediate' | 'hourly' | 'digest';
  alertCategories: NewsCategory[];
  timezone: string;
}

export interface UserPreferences {
  language: Language;
  theme: 'light' | 'dark';
  glassStyle: GlassStyle;
  interests: NewsCategory[];
  selectedCity: {
    name: string;
    latitude: number;
    longitude: number;
    country?: string;
  };
  briefingConfig: BriefingConfig;
  notifications: NotificationPreferences;
  audio: {
    voiceLang: Language;
    rate: number;
    readSummaries: boolean;
  };
}

export interface NotificationLogEntry {
  id: string;
  notificationType: 'morning_briefing' | 'breaking_alert';
  title: string;
  message: string;
  scheduledAt: string;
  sentAt?: string;
  deliveryStatus: 'delivered_local' | 'queued_fcm' | 'skipped_duplicate' | 'disabled' | 'requires_fcm_setup';
}

export interface ServiceHealth {
  geminiConfigured: boolean;
  gnewsConfigured: boolean;
  youtubeConfigured: boolean;
  firebaseClientConfigured: boolean;
  weatherStatus: 'ok' | 'degraded';
}
