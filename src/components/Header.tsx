import { Bell, Moon, Sun } from 'lucide-react';
import type { Language, NavTab } from '../types/news';
import { UI_TEXT } from '../utils/i18n';

interface HeaderProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  language: Language;
  onToggleLanguage: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenNotifications: () => void;
  unreadAlertsCount: number;
}

export function Header({
  activeTab,
  onSelectTab,
  language,
  onToggleLanguage,
  theme,
  onToggleTheme,
  onOpenNotifications,
  unreadAlertsCount,
}: HeaderProps) {
  const t = UI_TEXT[language];
  const tabs: { id: NavTab; label: string }[] = [
    { id: 'home', label: t.nav.home },
    { id: 'explore', label: t.nav.explore },
    { id: 'listen', label: t.nav.listen },
    { id: 'settings', label: t.nav.settings },
  ];

  return (
    <header className="sticky top-0 z-30 pointer-events-none">
      {/* ChatGPT-style soft feathered top scrim (fades content cleanly beneath header) */}
      <div
        aria-hidden="true"
        className="nb-top-scrim absolute inset-x-0 top-0 h-[84px] md:h-[92px] pointer-events-none"
      />

      <div className="relative mx-auto flex h-[58px] md:h-[68px] max-w-6xl items-center justify-between gap-3 md:gap-6 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Floating custom NEWS BUDDY AI logo emblem + wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className="pointer-events-auto inline-flex items-center gap-2.5 rounded-full liquid-glass-pill pl-1.5 pr-3.5 py-1.5 font-sans text-[14px] sm:text-[15px] font-extrabold tracking-[-0.03em] text-[#111113] transition-transform active:scale-95 dark:text-[#F5F5F7] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A]"
        >
          <img
            src="/news-buddy-logo.jpg"
            alt="NEWS BUDDY AI"
            className="h-7 w-7 rounded-full object-cover shadow-[0_2px_8px_rgba(11,18,36,0.3)] ring-1 ring-black/10 dark:ring-white/25 shrink-0"
          />
          <span>{t.brand}</span>
        </button>

        {/* Zone 2: Floating centered desktop nav capsule */}
        <nav
          aria-label="Primary navigation"
          className="pointer-events-auto hidden md:flex items-center gap-0.5 rounded-full liquid-glass-pill p-1"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                aria-current={active ? 'page' : undefined}
                className={`inline-flex h-8 items-center rounded-full px-4 text-[13px] whitespace-nowrap shrink-0 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A] ${
                  active
                    ? 'bg-[#111113] text-white font-semibold shadow-xs dark:bg-[#F5F5F7] dark:text-[#111113]'
                    : 'text-[#52525B] font-medium hover:text-[#111113] dark:text-[#A1A1AA] dark:hover:text-[#F5F5F7]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Floating quick Light/Dark toggle, Language toggle, Notifications */}
        <div className="pointer-events-auto flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={
              theme === 'dark'
                ? language === 'hi'
                  ? 'लाइट मोड चालू करें'
                  : 'Switch to light mode'
                : language === 'hi'
                ? 'डार्क मोड चालू करें'
                : 'Switch to dark mode'
            }
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full liquid-glass-pill text-[#111113] transition-transform active:scale-95 hover:opacity-90 dark:text-[#F5F5F7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A]"
          >
            {theme === 'dark' ? (
              <Sun className="h-[15px] w-[15px]" strokeWidth={2} aria-hidden="true" />
            ) : (
              <Moon className="h-[15px] w-[15px]" strokeWidth={2} aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onToggleLanguage}
            aria-label={language === 'en' ? 'Switch language to Hindi' : 'Switch language to English'}
            className="inline-flex h-9 min-w-[40px] items-center justify-center rounded-full liquid-glass-pill px-2.5 text-[11.5px] font-semibold text-[#111113] transition-transform active:scale-95 dark:text-[#F5F5F7] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A]"
          >
            {language === 'en' ? 'हिं' : 'EN'}
          </button>

          <button
            type="button"
            onClick={onOpenNotifications}
            aria-label={
              unreadAlertsCount > 0
                ? `${t.notifications} (${unreadAlertsCount})`
                : t.notifications
            }
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-full liquid-glass-pill text-[#111113] transition-transform active:scale-95 dark:text-[#F5F5F7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A]"
          >
            <Bell className="h-[15px] w-[15px]" strokeWidth={2} aria-hidden="true" />
            {unreadAlertsCount > 0 && (
              <span
                aria-hidden="true"
                className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#BE123C] px-1 text-[9.5px] font-bold text-white tabular-nums shadow-xs"
              >
                {unreadAlertsCount > 9 ? '9+' : unreadAlertsCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
