import { Home, Compass, Headphones, Settings } from 'lucide-react';
import type { Language, NavTab } from '../types/news';
import { UI_TEXT } from '../utils/i18n';

interface BottomNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  language: Language;
}

export function BottomNav({ activeTab, onSelectTab, language }: BottomNavProps) {
  const t = UI_TEXT[language];
  const items: { id: NavTab; label: string; icon: typeof Home }[] = [
    { id: 'home', label: t.nav.home, icon: Home },
    { id: 'explore', label: t.nav.explore, icon: Compass },
    { id: 'listen', label: t.nav.listen, icon: Headphones },
    { id: 'settings', label: t.nav.settings, icon: Settings },
  ];

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-40 flex justify-center pointer-events-none md:hidden"
      style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
    >
      {/* Soft feathered bottom scrim behind floating nav bar */}
      <div
        aria-hidden="true"
        className="nb-bottom-scrim absolute inset-x-0 bottom-0 h-[108px] pointer-events-none"
      />
      {/* Subtle ambient shadow halo behind the pill */}
      <div
        aria-hidden="true"
        className="absolute bottom-2 left-1/2 -translate-x-1/2 h-11 w-[238px] rounded-full bg-black/15 blur-xl dark:bg-black/65 pointer-events-none"
      />

      <nav
        aria-label="Mobile navigation"
        className="relative pointer-events-auto liquid-glass nb-nav-shadow flex items-center gap-0.5 rounded-full px-1.5 py-1"
      >
        {items.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={active ? 'page' : undefined}
              aria-label={item.label}
              className={`flex h-9 items-center justify-center gap-1.5 rounded-full px-3 text-[11px] font-semibold transition-all duration-200 focus-visible:outline-2 focus-visible:outline-[#1E3A8A] ${
                active
                  ? 'bg-[#111113] text-white shadow-sm dark:bg-white dark:text-[#111113]'
                  : 'text-[#52525B] hover:text-[#111113] dark:text-[#A1A1AA] dark:hover:text-[#F5F5F7]'
              }`}
            >
              <Icon
                className="h-[15px] w-[15px] shrink-0"
                strokeWidth={active ? 2.3 : 1.9}
                aria-hidden="true"
              />
              {active && (
                <span className="leading-none whitespace-nowrap pr-0.5">{item.label}</span>
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
