import type { NewsArticle, UserPreferences, WeatherData } from '../types/news';

const DB_NAME = 'news_buddy_ai_offline';
const DB_VERSION = 1;
const STORE_SAVED = 'saved_articles';
const STORE_CACHE = 'cache_kv';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_SAVED)) {
        db.createObjectStore(STORE_SAVED, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_CACHE)) {
        db.createObjectStore(STORE_CACHE, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export interface SavedArticleRecord extends NewsArticle {
  savedAt: string;
}

export async function getAllSavedArticles(): Promise<SavedArticleRecord[]> {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_SAVED, 'readonly');
      const req = tx.objectStore(STORE_SAVED).getAll();
      req.onsuccess = () => {
        const items = (req.result || []) as SavedArticleRecord[];
        items.sort((a, b) => Date.parse(b.savedAt) - Date.parse(a.savedAt));
        resolve(items);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function saveArticleOffline(article: NewsArticle): Promise<void> {
  try {
    const db = await openDB();
    const record: SavedArticleRecord = {
      ...article,
      savedAt: new Date().toISOString(),
    };
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_SAVED, 'readwrite');
      tx.objectStore(STORE_SAVED).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Graceful no-op in restricted browsing contexts
  }
}

export async function removeSavedArticle(id: string): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_SAVED, 'readwrite');
      tx.objectStore(STORE_SAVED).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Graceful no-op
  }
}

export async function setCachedValue<T>(key: string, value: T): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_CACHE, 'readwrite');
      tx.objectStore(STORE_CACHE).put({
        key,
        value,
        cachedAt: new Date().toISOString(),
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Ignore storage quota / private mode failures
  }
}

export async function getCachedValue<T>(
  key: string
): Promise<{ value: T; cachedAt: string } | null> {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_CACHE, 'readonly');
      const req = tx.objectStore(STORE_CACHE).get(key);
      req.onsuccess = () => {
        if (!req.result) resolve(null);
        else resolve({ value: req.result.value as T, cachedAt: req.result.cachedAt });
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

export async function clearOfflineCache(): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction([STORE_CACHE], 'readwrite');
      tx.objectStore(STORE_CACHE).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Ignore
  }
}

const PREFS_KEY = 'news_buddy_preferences_v2';
const SENT_ALERTS_KEY = 'news_buddy_sent_alerts_v2';

export function loadPreferences(fallback: UserPreferences): UserPreferences {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    const validGlass =
      parsed.glassStyle === 'standard' ||
      parsed.glassStyle === 'neutral' ||
      parsed.glassStyle === 'liquid'
        ? parsed.glassStyle
        : fallback.glassStyle;
    return {
      ...fallback,
      ...parsed,
      glassStyle: validGlass,
      selectedCity: { ...fallback.selectedCity, ...(parsed.selectedCity || {}) },
      briefingConfig: { ...fallback.briefingConfig, ...(parsed.briefingConfig || {}) },
      notifications: { ...fallback.notifications, ...(parsed.notifications || {}) },
      audio: { ...fallback.audio, ...(parsed.audio || {}) },
    };
  } catch {
    return fallback;
  }
}

export function savePreferences(prefs: UserPreferences): void {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore
  }
}

export function loadSentAlertIds(): Set<string> {
  try {
    const raw = localStorage.getItem(SENT_ALERTS_KEY);
    if (!raw) return new Set();
    return new Set(JSON.parse(raw) as string[]);
  } catch {
    return new Set();
  }
}

export function saveSentAlertIds(ids: Set<string>): void {
  try {
    localStorage.setItem(SENT_ALERTS_KEY, JSON.stringify([...ids].slice(-100)));
  } catch {
    // Ignore
  }
}

export async function cacheWeatherOffline(weather: WeatherData): Promise<void> {
  await setCachedValue(`weather:${weather.city.toLowerCase()}`, weather);
}
