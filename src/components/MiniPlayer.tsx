import { Pause, Play, SkipForward, X, Headphones } from 'lucide-react';
import type { Language, NewsArticle } from '../types/news';

interface MiniPlayerProps {
  article: NewsArticle | null;
  language: Language;
  isPlaying: boolean;
  isPaused: boolean;
  progress: number;
  onPause: () => void;
  onResume: () => void;
  onNext: () => void;
  onStop: () => void;
  onOpenListen: () => void;
}

export function MiniPlayer({
  article,
  language,
  isPlaying,
  isPaused,
  progress,
  onPause,
  onResume,
  onNext,
  onStop,
  onOpenListen,
}: MiniPlayerProps) {
  if (!article || (!isPlaying && !isPaused)) return null;

  const title = language === 'hi' ? article.titleHi || article.title : article.title;
  const clampedProgress = Math.min(100, Math.max(0, progress));

  return (
    <aside
      aria-label={language === 'hi' ? 'ऑडियो प्लेयर' : 'Audio briefing mini player'}
      className="fixed bottom-[68px] left-3 right-3 z-40 md:bottom-5 md:left-auto md:right-5 md:w-[348px] liquid-glass nb-nav-shadow overflow-hidden rounded-full"
    >
      {/* Delicate playback progress hairline along bottom edge */}
      <div className="absolute bottom-0 left-4 right-4 h-[2px] rounded-full bg-black/8 dark:bg-white/10" aria-hidden="true">
        <div
          className="h-full rounded-full bg-[#BE123C] transition-all duration-200 dark:bg-[#FB7185]"
          style={{ width: `${clampedProgress}%` }}
        />
      </div>

      <div className="flex items-center gap-2.5 pl-2.5 pr-2 py-1.5">
        <button
          type="button"
          onClick={onOpenListen}
          className="flex min-w-0 flex-1 items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-[#1E3A8A] rounded-full"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#BE123C]/12 text-[#BE123C] dark:bg-[#FB7185]/20 dark:text-[#FB7185]">
            <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-[#111113] dark:text-[#F5F5F7]">
              {title}
            </p>
            <p className="truncate text-[10.5px] text-[#63636A] dark:text-[#9A9AA2]">
              {article.sourceName}
              {' · '}
              {isPlaying
                ? language === 'hi'
                  ? 'चल रहा है'
                  : 'Playing'
                : language === 'hi'
                ? 'रुका हुआ'
                : 'Paused'}
            </p>
          </div>
        </button>

        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={isPlaying ? onPause : onResume}
            aria-label={isPlaying ? (language === 'hi' ? 'रोकें' : 'Pause') : (language === 'hi' ? 'चलाएँ' : 'Resume')}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#111113] text-white transition-transform active:scale-95 dark:bg-white dark:text-[#111113]"
          >
            {isPlaying ? (
              <Pause className="h-3.5 w-3.5" fill="currentColor" />
            ) : (
              <Play className="h-3.5 w-3.5 translate-x-[0.5px]" fill="currentColor" />
            )}
          </button>

          <button
            type="button"
            onClick={onNext}
            aria-label={language === 'hi' ? 'अगली खबर' : 'Next story'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#3F3F46] hover:bg-black/6 dark:text-[#D4D4D8] dark:hover:bg-white/10"
          >
            <SkipForward className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={onStop}
            aria-label={language === 'hi' ? 'ऑडियो बंद करें' : 'Close player'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#63636A] hover:bg-black/6 dark:text-[#9A9AA2] dark:hover:bg-white/10"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
}
