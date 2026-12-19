import { useState } from 'react';
import { RotateCcw, Smartphone, Sparkles, Trash2 } from 'lucide-react';
import type { GlassStyle, Language, NewsCategory, UserPreferences } from '../types/news';
import { CATEGORY_LABELS, UI_TEXT } from '../utils/i18n';
import { PWAInstallButton } from './PWAInstallButton';

const INTEREST_OPTIONS: NewsCategory[] = [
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

interface SettingsViewProps {
  preferences: UserPreferences;
  savedCount: number;
  readCount?: number;
  firebaseConfigured: boolean;
  onUpdate: (next: UserPreferences) => void;
  onReset: () => void;
  onClearCache: () => Promise<void>;
  onClearReadHistory?: () => void;
  onSaveNotificationSchedule: () => Promise<string>;
}

export function SettingsView({
  preferences,
  savedCount,
  readCount = 0,
  firebaseConfigured,
  onUpdate,
  onReset,
  onClearCache,
  onClearReadHistory,
  onSaveNotificationSchedule,
}: SettingsViewProps) {
  const language: Language = preferences.language;
  const t = UI_TEXT[language];
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [showPrivacy, setShowPrivacy] = useState(false);

  const glassOptions: { id: GlassStyle; label: string; desc: string }[] = [
    {
      id: 'standard',
      label: language === 'hi' ? 'स्टैंडर्ड' : 'Standard',
      desc:
        language === 'hi'
          ? 'क्लासिक ठोस और साफ़ एडिटोरियल सतहें'
          : 'Classic solid editorial surfaces with no blur',
    },
    {
      id: 'neutral',
      label: language === 'hi' ? 'न्यूट्रल' : 'Neutral',
      desc:
        language === 'hi'
          ? 'हल्का संतुलित फ्रॉस्टेड ग्लास केवल नेविगेशन पर'
          : 'Subtle frosted glass on bars, crisp solid cards',
    },
    {
      id: 'liquid',
      label: language === 'hi' ? 'लिक्विड' : 'Liquid',
      desc:
        language === 'hi'
          ? 'iOS जैसा रिफ्रेक्टिव लिक्विड ग्लास और सॉफ्ट शीन'
          : 'iOS-style refractive liquid glass with specular rim',
    },
  ];

  const activeGlassMeta =
    glassOptions.find((g) => g.id === preferences.glassStyle) || glassOptions[2];

  const toggleInterest = (cat: NewsCategory) => {
    const exists = preferences.interests.includes(cat);
    const next = exists
      ? preferences.interests.filter((c) => c !== cat)
      : [...preferences.interests, cat];
    onUpdate({ ...preferences, interests: next });
  };

  const toggleAlertCategory = (cat: NewsCategory) => {
    const exists = preferences.notifications.alertCategories.includes(cat);
    const next = exists
      ? preferences.notifications.alertCategories.filter((c) => c !== cat)
      : [...preferences.notifications.alertCategories, cat];
    onUpdate({
      ...preferences,
      notifications: { ...preferences.notifications, alertCategories: next },
    });
  };

  const handleScheduleSave = async () => {
    const msg = await onSaveNotificationSchedule();
    setStatusMsg(msg);
  };

  const handleClearCache = async () => {
    await onClearCache();
    setStatusMsg(
      language === 'hi'
        ? 'कैश्ड डेटा साफ़ कर दिया गया। सहेजे गए लेख सुरक्षित हैं।'
        : 'Offline cache cleared. Your bookmarked articles remain saved.'
    );
  };

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 pt-2 sm:pt-4 pb-12 space-y-6">
      <div className="space-y-1">
        <h1 className="font-sans text-[28px] sm:text-[36px] leading-[1.06] font-extrabold tracking-[-0.035em] text-[#111113] dark:text-[#F5F5F7]">
          {t.settingsTitle}
        </h1>
        <p className="text-[14px] text-[#63636A] dark:text-[#9A9AA2]">
          {t.settingsSubtitle}
        </p>
      </div>

      {statusMsg && (
        <div
          role="status"
          className="editorial-card rounded-2xl px-4 py-3 text-sm font-medium text-[#111113] dark:text-[#F5F5F7]"
        >
          {statusMsg}
        </div>
      )}

      {/* Appearance & Liquid Glass Design Control */}
      <section className="editorial-card rounded-[24px] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="font-sans text-[15px] font-bold text-[#111113] dark:text-[#F5F5F7]">
              {t.languageSection}
            </h2>
            <p className="text-xs text-[#63636A] dark:text-[#9A9AA2]">
              {language === 'hi' ? 'इंटरफ़ेस और सारांश भाषा' : 'Primary interface and summary language'}
            </p>
          </div>
          <div className="flex rounded-full liquid-glass-pill p-1 w-fit">
            {(['en', 'hi'] as Language[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => onUpdate({ ...preferences, language: code })}
                className={`h-8 rounded-full px-4 text-xs font-semibold transition-all ${
                  preferences.language === code
                    ? 'bg-[#111113] text-white shadow-xs dark:bg-white dark:text-[#111113]'
                    : 'text-[#63636A] dark:text-[#A1A1AA]'
                }`}
              >
                {code === 'en' ? 'English' : 'हिंदी'}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-4 border-t editorial-rule">
          <div>
            <h2 className="font-sans text-[15px] font-bold text-[#111113] dark:text-[#F5F5F7]">
              {t.appearanceSection}
            </h2>
            <p className="text-xs text-[#63636A] dark:text-[#9A9AA2]">
              {language === 'hi'
                ? 'साफ़ लाइट एडिटोरियल या गहरा OLED डार्क मोड'
                : 'Crisp editorial white or low-glare OLED dark mode'}
            </p>
          </div>
          <div className="flex rounded-full liquid-glass-pill p-1 w-fit">
            <button
              type="button"
              onClick={() => onUpdate({ ...preferences, theme: 'light' })}
              className={`h-8 rounded-full px-4 text-xs font-semibold transition-all ${
                preferences.theme === 'light'
                  ? 'bg-[#111113] text-white shadow-xs dark:bg-white dark:text-[#111113]'
                  : 'text-[#63636A] dark:text-[#A1A1AA]'
              }`}
            >
              {t.lightMode}
            </button>
            <button
              type="button"
              onClick={() => onUpdate({ ...preferences, theme: 'dark' })}
              className={`h-8 rounded-full px-4 text-xs font-semibold transition-all ${
                preferences.theme === 'dark'
                  ? 'bg-[#111113] text-white shadow-xs dark:bg-white dark:text-[#111113]'
                  : 'text-[#63636A] dark:text-[#A1A1AA]'
              }`}
            >
              {t.darkMode}
            </button>
          </div>
        </div>

        {/* 3-Mode Liquid Glass Control: Standard | Neutral | Liquid */}
        <div className="space-y-3 pt-4 border-t editorial-rule">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-start gap-2">
              <Sparkles
                className="h-4 w-4 mt-0.5 text-[#1D4ED8] dark:text-[#60A5FA] shrink-0"
                aria-hidden="true"
              />
              <div>
                <h2 className="font-sans text-[15px] font-bold text-[#111113] dark:text-[#F5F5F7]">
                  {language === 'hi' ? 'लिक्विड ग्लास डिज़ाइन' : 'Glass Design'}
                </h2>
                <p className="text-xs text-[#63636A] dark:text-[#9A9AA2]">
                  {activeGlassMeta.desc}
                </p>
              </div>
            </div>

            <div
              role="radiogroup"
              aria-label={language === 'hi' ? 'ग्लास डिज़ाइन मोड' : 'Glass design style'}
              className="flex rounded-full liquid-glass-pill p-1 w-fit"
            >
              {glassOptions.map((opt) => {
                const active = (preferences.glassStyle || 'liquid') === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => onUpdate({ ...preferences, glassStyle: opt.id })}
                    className={`h-8 rounded-full px-3.5 text-xs font-semibold transition-all whitespace-nowrap ${
                      active
                        ? 'bg-[#1D4ED8] text-white shadow-sm dark:bg-[#60A5FA] dark:text-[#0B1120]'
                        : 'text-[#63636A] hover:text-[#111113] dark:text-[#A1A1AA] dark:hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live visual preview swatch showing how the selected glass mode looks over color */}
          <div className="relative overflow-hidden rounded-2xl p-4 bg-gradient-to-r from-[#0EA5E9]/25 via-[#6366F1]/20 to-[#F43F5E]/22 dark:from-[#1D4ED8]/40 dark:via-[#4F46E5]/30 dark:to-[#BE123C]/35">
            <div className="liquid-glass flex items-center justify-between gap-3 rounded-full px-4 py-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src="/news-buddy-logo.jpg"
                  alt=""
                  className="h-6 w-6 rounded-md object-cover shrink-0"
                />
                <span className="truncate text-xs font-semibold text-[#111113] dark:text-[#F5F5F7]">
                  NEWS BUDDY AI · {activeGlassMeta.label}
                </span>
              </div>
              <span className="rounded-full bg-[#111113] px-2.5 py-0.5 text-[10.5px] font-semibold text-white dark:bg-white dark:text-[#111113]">
                {language === 'hi' ? 'सक्रिय' : 'Active'}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Personalization */}
      <section className="editorial-card rounded-[24px] p-5 sm:p-6 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-sans text-[15px] font-bold text-[#111113] dark:text-[#F5F5F7]">
              {t.personalizationSection}
            </h2>
            <p className="text-xs text-[#63636A] dark:text-[#9A9AA2]">
              {language === 'hi'
                ? 'आपकी रुचियों के अनुसार खबरों को प्राथमिकता मिलेगी; महत्वपूर्ण ब्रेकिंग खबरें हमेशा ऊपर रहेंगी।'
                : 'Selected topics rank higher in your feed. Breaking news is never hidden.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#BE123C] hover:underline shrink-0 dark:text-[#FB7185]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.resetPreferences}</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {INTEREST_OPTIONS.map((cat) => {
            const active = preferences.interests.includes(cat);
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => toggleInterest(cat)}
                className={`h-8.5 rounded-full px-3.5 text-xs font-semibold transition-all ${
                  active
                    ? 'bg-[#111113] text-white shadow-xs dark:bg-white dark:text-[#111113]'
                    : 'liquid-glass-pill text-[#4A4A52] hover:text-[#111113] dark:text-[#C5C5CC]'
                }`}
              >
                {CATEGORY_LABELS[cat][language]}
              </button>
            );
          })}
        </div>
      </section>

      {/* Morning Briefing Counts */}
      <section className="editorial-card rounded-[24px] p-5 sm:p-6 space-y-4">
        <h2 className="font-sans text-[15px] font-bold text-[#111113] dark:text-[#F5F5F7]">
          {t.briefingConfigSection}
        </h2>
        <div className="grid gap-3.5 sm:grid-cols-2">
          {(
            [
              ['indiaCount', language === 'hi' ? 'भारत समाचार संख्या' : 'India stories'],
              ['worldCount', language === 'hi' ? 'दुनिया समाचार संख्या' : 'World stories'],
              ['techCount', language === 'hi' ? 'तकनीक और एआई संख्या' : 'Tech & AI stories'],
              ['businessCount', language === 'hi' ? 'व्यापार संख्या' : 'Business stories'],
              ['sportsCount', language === 'hi' ? 'खेल संख्या' : 'Sports highlights'],
            ] as const
          ).map(([key, label]) => (
            <label
              key={key}
              className="flex items-center justify-between gap-4 text-sm text-[#3F3F46] dark:text-[#D4D4D8]"
            >
              <span>{label}</span>
              <input
                type="number"
                min={1}
                max={10}
                value={preferences.briefingConfig[key]}
                onChange={(e) => {
                  const val = Math.min(10, Math.max(1, Number(e.target.value) || 1));
                  onUpdate({
                    ...preferences,
                    briefingConfig: { ...preferences.briefingConfig, [key]: val },
                  });
                }}
                className="h-9 w-16 rounded-full liquid-glass-pill px-2 text-center text-sm font-semibold tabular-nums text-[#111113] dark:text-[#F5F5F7]"
              />
            </label>
          ))}
        </div>
      </section>

      {/* Notifications */}
      <section className="editorial-card rounded-[24px] p-5 sm:p-6 space-y-4">
        <h2 className="font-sans text-[15px] font-bold text-[#111113] dark:text-[#F5F5F7]">
          {t.notificationSection}
        </h2>
        <div className="space-y-3 text-sm">
          <label className="flex items-center justify-between gap-4">
            <span className="text-[#27272A] dark:text-[#E4E4E7]">
              {language === 'hi' ? 'मॉर्निंग ब्रीफिंग सूचनाएँ सक्षम करें' : 'Enable morning briefing notifications'}
            </span>
            <input
              type="checkbox"
              checked={preferences.notifications.enabled}
              onChange={(e) =>
                onUpdate({
                  ...preferences,
                  notifications: { ...preferences.notifications, enabled: e.target.checked },
                })
              }
              className="h-4.5 w-4.5 accent-[#1D4ED8]"
            />
          </label>

          <label className="flex items-center justify-between gap-4">
            <span className="text-[#27272A] dark:text-[#E4E4E7]">
              {language === 'hi' ? 'ब्रेकिंग न्यूज़ अलर्ट' : 'Important breaking news alerts'}
            </span>
            <input
              type="checkbox"
              checked={preferences.notifications.breakingAlerts}
              onChange={(e) =>
                onUpdate({
                  ...preferences,
                  notifications: { ...preferences.notifications, breakingAlerts: e.target.checked },
                })
              }
              className="h-4.5 w-4.5 accent-[#1D4ED8]"
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2 pt-2">
            <label className="flex flex-col gap-1.5 text-xs text-[#63636A] dark:text-[#9A9AA2]">
              <span>{language === 'hi' ? 'दैनिक समय' : 'Morning delivery time'}</span>
              <input
                type="time"
                value={preferences.notifications.morningTime}
                onChange={(e) =>
                  onUpdate({
                    ...preferences,
                    notifications: { ...preferences.notifications, morningTime: e.target.value },
                  })
                }
                className="h-10 rounded-xl liquid-glass-pill px-3 text-sm tabular-nums text-[#111113] dark:text-[#F5F5F7]"
              />
            </label>

            <label className="flex flex-col gap-1.5 text-xs text-[#63636A] dark:text-[#9A9AA2]">
              <span>{language === 'hi' ? 'अलर्ट आवृत्ति' : 'Alert frequency'}</span>
              <select
                value={preferences.notifications.alertFrequency}
                onChange={(e) =>
                  onUpdate({
                    ...preferences,
                    notifications: {
                      ...preferences.notifications,
                      alertFrequency: e.target.value as 'immediate' | 'hourly' | 'digest',
                    },
                  })
                }
                className="h-10 rounded-xl liquid-glass-pill px-3 text-sm text-[#111113] dark:text-[#F5F5F7]"
              >
                <option value="immediate">{language === 'hi' ? 'केवल तत्काल ब्रेकिंग' : 'Immediate (breaking only)'}</option>
                <option value="hourly">{language === 'hi' ? 'प्रति घंटा सारांश' : 'Hourly cap'}</option>
                <option value="digest">{language === 'hi' ? 'दैनिक डाइजेस्ट' : 'Morning digest only'}</option>
              </select>
            </label>
          </div>

          <div className="pt-2">
            <p className="text-xs text-[#63636A] dark:text-[#9A9AA2] mb-2">
              {language === 'hi' ? 'अलर्ट श्रेणियां:' : 'Breaking alert categories:'}
            </p>
            <div className="flex flex-wrap gap-2">
              {(['India', 'World', 'AI', 'Technology', 'Business', 'Sports'] as NewsCategory[]).map((cat) => {
                const active = preferences.notifications.alertCategories.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleAlertCategory(cat)}
                    className={`h-8 rounded-full px-3 text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-[#1D4ED8]/14 text-[#1D4ED8] ring-1 ring-[#1D4ED8]/30 dark:bg-[#60A5FA]/20 dark:text-[#60A5FA]'
                        : 'liquid-glass-pill text-[#63636A] dark:text-[#A1A1AA]'
                    }`}
                  >
                    {CATEGORY_LABELS[cat][language]}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleScheduleSave}
              className="h-9 rounded-full bg-[#111113] px-4 text-xs font-semibold text-white hover:bg-[#27272A] dark:bg-white dark:text-[#111113]"
            >
              {language === 'hi' ? 'शेड्यूल प्राथमिकता सहेजें' : 'Save notification schedule'}
            </button>
            <span className="text-xs text-[#63636A] dark:text-[#9A9AA2]">
              {preferences.notifications.timezone} ·{' '}
              {firebaseConfigured
                ? 'Cloud sync optional'
                : language === 'hi'
                ? 'स्थानीय मोड'
                : 'Local mode'}
            </span>
          </div>
        </div>
      </section>

      {/* Audio Defaults */}
      <section className="editorial-card rounded-[24px] p-5 sm:p-6 space-y-4">
        <h2 className="font-sans text-[15px] font-bold text-[#111113] dark:text-[#F5F5F7]">
          {t.audioSection}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 text-sm">
          <label className="flex flex-col gap-1.5 text-xs text-[#63636A] dark:text-[#9A9AA2]">
            <span>{t.voiceLabel}</span>
            <select
              value={preferences.audio.voiceLang}
              onChange={(e) =>
                onUpdate({
                  ...preferences,
                  audio: { ...preferences.audio, voiceLang: e.target.value as Language },
                })
              }
              className="h-10 rounded-xl liquid-glass-pill px-3 text-sm text-[#111113] dark:text-[#F5F5F7]"
            >
              <option value="en">English (IN)</option>
              <option value="hi">हिंदी (India)</option>
            </select>
          </label>

          <label className="flex flex-col gap-1.5 text-xs text-[#63636A] dark:text-[#9A9AA2]">
            <span>{t.speedLabel}</span>
            <select
              value={String(preferences.audio.rate)}
              onChange={(e) =>
                onUpdate({
                  ...preferences,
                  audio: { ...preferences.audio, rate: Number(e.target.value) },
                })
              }
              className="h-10 rounded-xl liquid-glass-pill px-3 text-sm tabular-nums text-[#111113] dark:text-[#F5F5F7]"
            >
              <option value="0.8">0.8x (Slower)</option>
              <option value="1">1.0x (Standard)</option>
              <option value="1.25">1.25x (Brisk)</option>
              <option value="1.5">1.5x (Fast)</option>
            </select>
          </label>
        </div>
      </section>

      {/* Offline Cache & Install PWA */}
      <section className="editorial-card rounded-[24px] p-5 sm:p-6 space-y-4">
        <h2 className="font-sans text-[15px] font-bold text-[#111113] dark:text-[#F5F5F7]">
          {t.offlineSection}
        </h2>
        <div className="space-y-4">
          <PWAInstallButton lang={language} />
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t editorial-rule">
            <p className="text-xs text-[#63636A] dark:text-[#9A9AA2] tabular-nums">
              {language === 'hi'
                ? `${savedCount} लेख ऑफ़लाइन पढ़ने के लिए सहेजे गए हैं।`
                : `${savedCount} articles bookmarked locally for offline reading.`}
            </p>
            <button
              type="button"
              onClick={handleClearCache}
              className="inline-flex h-9 items-center gap-1.5 rounded-full liquid-glass-pill px-3.5 text-xs font-semibold text-[#BE123C] dark:text-[#FB7185]"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.clearCache}</span>
            </button>
          </div>
          {onClearReadHistory && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t editorial-rule">
              <p className="text-xs text-[#63636A] dark:text-[#9A9AA2] tabular-nums">
                {language === 'hi'
                  ? `${readCount} खबरें पढ़ी गई चिह्नित हैं।`
                  : `${readCount} stories marked as read.`}
              </p>
              <button
                type="button"
                disabled={readCount === 0}
                onClick={() => {
                  onClearReadHistory();
                  setStatusMsg(
                    language === 'hi'
                      ? 'पढ़ने का इतिहास रीसेट किया गया।'
                      : 'Reading history cleared.'
                  );
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-full liquid-glass-pill px-3.5 text-xs font-semibold text-[#111113] disabled:opacity-40 dark:text-[#F5F5F7]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{language === 'hi' ? 'पठन इतिहास रीसेट करें' : 'Reset read history'}</span>
              </button>
            </div>
          )}
          <div className="flex items-start gap-2.5 rounded-2xl bg-black/[0.035] px-4 py-3 text-xs text-[#3C3C43] dark:bg-white/[0.05] dark:text-[#EBEBF5]/75">
            <Smartphone className="h-4 w-4 mt-0.5 shrink-0 text-[#0A84FF]" aria-hidden="true" />
            <p className="leading-relaxed">
              {language === 'hi'
                ? 'Android APK बनाने के लिए GitHub Actions वर्कफ़्लो (.github/workflows/build-apk.yml) तैयार है। GitHub पर पुश करें और Actions से असली news-buddy-ai.apk डाउनलोड करें।'
                : 'Ready to build via GitHub Actions (.github/workflows/build-apk.yml). Push this project to GitHub and download your compiled news-buddy-ai.apk from the Actions tab.'}
            </p>
          </div>
        </div>
      </section>

      {/* About & Privacy featuring custom NEWS BUDDY AI logo */}
      <section className="editorial-card rounded-[24px] p-5 sm:p-6 space-y-4 text-sm text-[#4A4A52] dark:text-[#C5C5CC]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <img
              src="/news-buddy-logo.jpg"
              alt="NEWS BUDDY AI"
              className="h-12 w-12 rounded-2xl object-cover shadow-md ring-1 ring-black/10 dark:ring-white/15 shrink-0"
            />
            <div>
              <h2 className="font-sans text-[15px] font-extrabold tracking-[-0.02em] text-[#111113] dark:text-[#F5F5F7]">
                NEWS BUDDY AI
              </h2>
              <p className="text-xs text-[#63636A] dark:text-[#9A9AA2]">
                Version 2.0 · {t.tagline}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowPrivacy((v) => !v)}
            className="text-xs font-semibold text-[#BE123C] hover:underline dark:text-[#FB7185]"
          >
            {showPrivacy
              ? language === 'hi'
                ? 'गोपनीयता नीति छिपाएँ'
                : 'Hide privacy policy'
              : language === 'hi'
              ? 'गोपनीयता नीति पढ़ें'
              : 'Read privacy policy'}
          </button>
        </div>

        {showPrivacy && (
          <div className="rounded-xl bg-black/[0.03] p-4 text-xs leading-relaxed space-y-2 dark:bg-white/[0.04]">
            <p>
              <strong>Data Minimization:</strong> Preferences, reading theme, glass design style, interests, and saved summaries stay inside your browser unless optional cloud sync is configured.
            </p>
            <p>
              <strong>Location Privacy:</strong> City weather lookup works manually without device permissions. Optional geolocation is requested only when you tap the location button.
            </p>
            <p>
              <strong>API Key Protection:</strong> External news, YouTube, and summarization requests run strictly through server-side routes so keys never reach the browser.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
