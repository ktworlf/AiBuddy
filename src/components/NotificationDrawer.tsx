import { Bell, X } from 'lucide-react';
import type { Language, NewsArticle, NotificationPreferences } from '../types/news';
import { UI_TEXT } from '../utils/i18n';
import { formatRelativeTime } from '../utils/newsLogic';

interface NotificationDrawerProps {
  open: boolean;
  language: Language;
  articles: NewsArticle[];
  prefs: NotificationPreferences;
  permissionState: string;
  onClose: () => void;
  onRequestPermission: () => void;
  onReadArticle: (article: NewsArticle) => void;
}

export function NotificationDrawer({
  open,
  language,
  articles,
  prefs,
  permissionState,
  onClose,
  onRequestPermission,
  onReadArticle,
}: NotificationDrawerProps) {
  if (!open) return null;
  const t = UI_TEXT[language];
  const breaking = articles.filter((a) => a.isBreaking);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="notifications-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-full w-full max-w-md flex-col border-l editorial-rule bg-white/96 backdrop-blur-2xl shadow-2xl dark:bg-[#121318]/95">
        <div className="flex items-center justify-between border-b liquid-glass-bar px-5 py-4">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-[#BE123C] dark:text-[#FB7185]" aria-hidden="true" />
            <h2
              id="notifications-drawer-title"
              className="font-sans text-[17px] font-bold tracking-[-0.02em] text-[#111113] dark:text-[#F5F5F7]"
            >
              {t.notifications}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full liquid-glass-pill text-[#111113] dark:text-[#F5F5F7]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
          {/* Morning Briefing Schedule Preview */}
          <div className="rounded-lg bg-[#F4F1E8] p-4 space-y-2 dark:bg-[#1F1E1B]">
            <p className="text-xs font-semibold text-[#1E3A8A] dark:text-[#60A5FA]">
              NEWS BUDDY AI – Morning Briefing
            </p>
            <p className="text-sm text-[#292723] dark:text-[#DDD8CE]">
              {language === 'hi'
                ? 'Good morning! आज की ताज़ा खबरें, मौसम और YouTube Trending अपडेट सुनें।'
                : `Scheduled for ${prefs.morningTime} (${prefs.timezone}).`}
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C5850] dark:text-[#A8A39A]">
              <span>
                {permissionState === 'granted'
                  ? language === 'hi'
                    ? 'ब्राउज़र अनुमति: सक्रिय'
                    : 'Browser permission: granted'
                  : permissionState === 'denied'
                  ? language === 'hi'
                    ? 'ब्राउज़र अनुमति: अस्वीकृत'
                    : 'Browser permission: blocked'
                  : language === 'hi'
                  ? 'ब्राउज़र अनुमति लंबित'
                  : 'Push permission not enabled'}
              </span>
              {permissionState !== 'granted' && permissionState !== 'unsupported' && (
                <button
                  type="button"
                  onClick={onRequestPermission}
                  className="font-semibold text-[#1E3A8A] hover:underline dark:text-[#60A5FA]"
                >
                  {language === 'hi' ? 'अनुमति दें' : 'Enable alerts'}
                </button>
              )}
            </div>
            <p className="text-[11px] leading-relaxed text-[#787268] dark:text-[#8E897F]">
              {language === 'hi'
                ? 'नोट: बैकग्राउंड डिवाइस पुश के लिए Firebase Cloud Messaging (FCM) सर्वर कॉन्फ़िगरेशन आवश्यक है।'
                : 'Note: Background scheduled push delivery requires Firebase Cloud Messaging (FCM) server configuration and device testing.'}
            </p>
          </div>

          {/* Breaking stories */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold tracking-wide text-[#5C5850] dark:text-[#A8A39A]">
              {language === 'hi' ? 'प्रमुख ब्रेकिंग अलर्ट' : 'High-Priority Breaking Alerts'}
            </h3>
            {breaking.length === 0 ? (
              <p className="text-sm text-[#5C5850] dark:text-[#A8A39A]">
                {language === 'hi'
                  ? 'इस समय कोई सक्रिय ब्रेकिंग अलर्ट नहीं है।'
                  : 'No active breaking alerts right now.'}
              </p>
            ) : (
              <ul className="divide-y editorial-rule border-t editorial-rule">
                {breaking.map((item) => (
                  <li key={item.id} className="py-3">
                    <button
                      type="button"
                      onClick={() => {
                        onReadArticle(item);
                        onClose();
                      }}
                      className="w-full text-left group"
                    >
                      <div className="text-xs text-[#991B1B] dark:text-[#FCA5A5] font-semibold mb-1">
                        {t.breaking} · {formatRelativeTime(item.publishedAt, language)}
                      </div>
                      <p className="font-serif text-[15px] font-semibold leading-snug text-[#181715] group-hover:text-[#1E3A8A] dark:text-[#F3F1EC] dark:group-hover:text-[#60A5FA]">
                        {language === 'hi' ? item.titleHi || item.title : item.title}
                      </p>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
