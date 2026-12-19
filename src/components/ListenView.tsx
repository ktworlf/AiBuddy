import {
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Square,
  Volume2,
  AlertCircle,
} from 'lucide-react';
import type { Language, NewsArticle } from '../types/news';
import { CATEGORY_LABELS, UI_TEXT } from '../utils/i18n';
import { formatRelativeTime } from '../utils/newsLogic';
import { SafeImage } from './SafeImage';

interface ListenViewProps {
  queue: NewsArticle[];
  language: Language;
  voiceLang: Language;
  rate: number;
  supported: boolean;
  isPlaying: boolean;
  isPaused: boolean;
  currentIndex: number;
  progress: number;
  currentArticle: NewsArticle | null;
  onPlay: (index?: number) => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  onNext: () => void;
  onPrevious: () => void;
  onChangeVoiceLang: (lang: Language) => void;
  onChangeRate: (rate: number) => void;
}

export function ListenView({
  queue,
  language,
  voiceLang,
  rate,
  supported,
  isPlaying,
  isPaused,
  currentIndex,
  progress,
  currentArticle,
  onPlay,
  onPause,
  onResume,
  onStop,
  onNext,
  onPrevious,
  onChangeVoiceLang,
  onChangeRate,
}: ListenViewProps) {
  const t = UI_TEXT[language];
  const title = currentArticle
    ? voiceLang === 'hi'
      ? currentArticle.titleHi || currentArticle.title
      : currentArticle.title
    : '';
  const summary = currentArticle
    ? voiceLang === 'hi'
      ? currentArticle.hindiSummary || currentArticle.englishSummary
      : currentArticle.englishSummary
    : '';

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 pt-4 sm:pt-7 pb-10 space-y-7">
      {/* Studio masthead */}
      <div className="space-y-0.5">
        <h1 className="font-sans text-[28px] sm:text-[36px] leading-[1.06] font-extrabold tracking-[-0.035em] text-[#111113] dark:text-[#F5F5F7]">
          {t.listenTitle}
        </h1>
        <p className="text-[14px] text-[#63636A] dark:text-[#9A9AA2]">
          {t.listenSubtitle}
        </p>
      </div>

      {!supported && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-[#BE123C]/25 bg-[#BE123C]/6 p-4 text-sm text-[#BE123C] dark:border-[#FB7185]/30 dark:text-[#FB7185]"
        >
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
          <span>{t.ttsUnsupported}</span>
        </div>
      )}

      {/* Primary Editorial Audio Studio Card */}
      <section className="editorial-card relative overflow-hidden rounded-[26px] p-5 sm:p-8">
        {/* Subtle ambient artwork glow behind active cover */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-[#BE123C]/8 blur-3xl dark:bg-[#FB7185]/10"
        />

        {currentArticle ? (
          <div className="relative space-y-6">
            <div className="flex flex-col sm:flex-row gap-5 sm:gap-7 items-center sm:items-start">
              {/* Cover artwork */}
              <div className="w-full max-w-[200px] sm:w-[190px] sm:max-w-none shrink-0 overflow-hidden rounded-[20px] shadow-[0_10px_28px_rgba(17,17,19,0.16)]">
                <SafeImage
                  src={currentArticle.imageUrl}
                  alt={title}
                  category={currentArticle.category}
                  aspectClassName="aspect-square"
                />
              </div>

              {/* Story metadata + headline */}
              <div className="min-w-0 flex-1 space-y-2.5 text-center sm:text-left">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-2 gap-y-1 text-[11px] font-bold uppercase tracking-[0.05em]">
                  <span className="text-[#BE123C] dark:text-[#FB7185]">
                    {CATEGORY_LABELS[currentArticle.category]?.[language] || currentArticle.category}
                  </span>
                  <span className="text-[#A1A1AA]" aria-hidden="true">·</span>
                  <span className="text-[#63636A] dark:text-[#9A9AA2] tabular-nums">
                    {currentIndex + 1} / {queue.length}
                  </span>
                  {isPlaying && (
                    <span className="inline-flex items-end gap-0.5 h-3.5 ml-1" aria-hidden="true">
                      <span className="wave-bar w-0.5 h-3 rounded-full bg-[#BE123C] dark:bg-[#FB7185]" style={{ animationDelay: '0ms' }} />
                      <span className="wave-bar w-0.5 h-3.5 rounded-full bg-[#BE123C] dark:bg-[#FB7185]" style={{ animationDelay: '160ms' }} />
                      <span className="wave-bar w-0.5 h-2.5 rounded-full bg-[#BE123C] dark:bg-[#FB7185]" style={{ animationDelay: '300ms' }} />
                    </span>
                  )}
                </div>

                <h2 className="font-serif text-[22px] sm:text-[26px] leading-[1.2] font-semibold tracking-[-0.02em] text-[#111113] dark:text-[#F5F5F7]">
                  {title}
                </h2>
                <p className="text-xs font-medium text-[#63636A] dark:text-[#9A9AA2]">
                  {currentArticle.sourceName}
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  {formatRelativeTime(currentArticle.publishedAt, language)}
                </p>
                <p className="line-clamp-3 text-[14px] leading-relaxed text-[#4A4A52] dark:text-[#C5C5CC]">
                  {summary}
                </p>
              </div>
            </div>

            {/* Progress track */}
            <div className="space-y-1.5">
              <div
                className="h-1.5 w-full overflow-hidden rounded-full bg-black/[0.07] dark:bg-white/[0.1]"
                role="progressbar"
                aria-valuenow={progress}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Audio playback progress"
              >
                <div
                  className="h-full rounded-full bg-[#BE123C] transition-[width] duration-200 dark:bg-[#FB7185]"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] font-medium text-[#63636A] dark:text-[#9A9AA2] tabular-nums">
                <span>
                  {isPlaying
                    ? language === 'hi'
                      ? 'ब्रीफिंग चल रही है…'
                      : 'Now playing'
                    : isPaused
                    ? language === 'hi'
                      ? 'रुका हुआ'
                      : 'Paused'
                    : language === 'hi'
                    ? 'सुनने के लिए तैयार'
                    : 'Ready to listen'}
                </span>
                <span>{progress}%</span>
              </div>
            </div>

            {/* Centered circular transport controls + Liquid Glass settings row */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-3 border-t editorial-rule">
              <div className="flex items-center justify-center sm:justify-start gap-3">
                <button
                  type="button"
                  onClick={onPrevious}
                  disabled={!supported || queue.length === 0}
                  aria-label={t.previous}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full liquid-glass-pill text-[#111113] transition-transform active:scale-95 disabled:opacity-35 dark:text-[#F5F5F7]"
                >
                  <SkipBack className="h-4 w-4" fill="currentColor" />
                </button>

                {isPlaying ? (
                  <button
                    type="button"
                    onClick={onPause}
                    disabled={!supported}
                    aria-label={t.pause}
                    className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#111113] text-white shadow-lg transition-transform active:scale-95 disabled:opacity-40 dark:bg-[#F5F5F7] dark:text-[#111113]"
                  >
                    <Pause className="h-6 w-6" fill="currentColor" />
                  </button>
                ) : isPaused ? (
                  <button
                    type="button"
                    onClick={onResume}
                    disabled={!supported}
                    aria-label={t.resume}
                    className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#111113] text-white shadow-lg transition-transform active:scale-95 disabled:opacity-40 dark:bg-[#F5F5F7] dark:text-[#111113]"
                  >
                    <Play className="h-6 w-6 translate-x-0.5" fill="currentColor" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onPlay()}
                    disabled={!supported || queue.length === 0}
                    aria-label={t.play}
                    className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#BE123C] text-white shadow-[0_8px_22px_rgba(190,18,60,0.32)] transition-transform active:scale-95 disabled:opacity-40 dark:bg-[#FB7185] dark:text-[#111113]"
                  >
                    <Play className="h-6 w-6 translate-x-0.5" fill="currentColor" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={onNext}
                  disabled={!supported || queue.length === 0}
                  aria-label={t.next}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full liquid-glass-pill text-[#111113] transition-transform active:scale-95 disabled:opacity-35 dark:text-[#F5F5F7]"
                >
                  <SkipForward className="h-4 w-4" fill="currentColor" />
                </button>

                <button
                  type="button"
                  onClick={onStop}
                  disabled={!isPlaying && !isPaused}
                  aria-label={t.stop}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full liquid-glass-pill text-[#63636A] transition-transform active:scale-95 disabled:opacity-30 dark:text-[#9A9AA2]"
                >
                  <Square className="h-3.5 w-3.5" fill="currentColor" />
                </button>
              </div>

              {/* Voice Language & Speed */}
              <div className="flex flex-wrap items-center justify-center sm:justify-end gap-2.5 text-xs">
                <div className="flex items-center gap-1.5 rounded-full liquid-glass-pill p-1">
                  <Volume2 className="h-3.5 w-3.5 ml-1.5 text-[#63636A] dark:text-[#9A9AA2]" aria-hidden="true" />
                  <button
                    type="button"
                    onClick={() => onChangeVoiceLang('en')}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors ${
                      voiceLang === 'en'
                        ? 'bg-[#111113] text-white dark:bg-white dark:text-[#111113]'
                        : 'text-[#63636A] dark:text-[#9A9AA2]'
                    }`}
                  >
                    English
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeVoiceLang('hi')}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors ${
                      voiceLang === 'hi'
                        ? 'bg-[#111113] text-white dark:bg-white dark:text-[#111113]'
                        : 'text-[#63636A] dark:text-[#9A9AA2]'
                    }`}
                  >
                    हिंदी
                  </button>
                </div>

                <label className="inline-flex items-center gap-1.5 rounded-full liquid-glass-pill pl-3 pr-2 py-1 text-[11px] font-medium text-[#63636A] dark:text-[#9A9AA2]">
                  <span className="sr-only">{t.speedLabel}</span>
                  <select
                    value={String(rate)}
                    onChange={(e) => onChangeRate(Number(e.target.value))}
                    className="bg-transparent text-[11.5px] font-semibold text-[#111113] tabular-nums focus:outline-none dark:text-[#F5F5F7]"
                  >
                    <option value="0.8">0.8x</option>
                    <option value="1">1.0x</option>
                    <option value="1.25">1.25x</option>
                    <option value="1.5">1.5x</option>
                  </select>
                </label>
              </div>
            </div>
          </div>
        ) : (
          <p className="text-sm text-[#63636A] dark:text-[#9A9AA2]">{t.noResults}</p>
        )}
      </section>

      {/* Up Next Briefing Queue */}
      <section className="editorial-card rounded-[22px] px-4 sm:px-6 pt-4 pb-2">
        <div className="flex items-baseline justify-between pb-3 border-b editorial-rule">
          <h2 className="font-sans text-[18px] font-extrabold tracking-[-0.02em] text-[#111113] dark:text-[#F5F5F7]">
            {t.queueTitle}
          </h2>
          <span className="text-xs font-medium text-[#63636A] dark:text-[#9A9AA2] tabular-nums">
            {queue.length} {language === 'hi' ? 'खबरें' : 'stories'}
          </span>
        </div>

        <ul className="divide-y editorial-rule">
          {queue.map((item, idx) => {
            const active = idx === currentIndex;
            const itemTitle = voiceLang === 'hi' ? item.titleHi || item.title : item.title;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onPlay(idx)}
                  disabled={!supported}
                  className="group flex w-full items-center gap-3.5 py-3.5 text-left transition-opacity hover:opacity-85 disabled:opacity-50"
                >
                  <span
                    className={`text-xs font-mono tabular-nums w-5 shrink-0 ${
                      active
                        ? 'font-bold text-[#BE123C] dark:text-[#FB7185]'
                        : 'text-[#8E8E93] dark:text-[#71717A]'
                    }`}
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </span>

                  {item.imageUrl && (
                    <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0">
                      <SafeImage
                        src={item.imageUrl}
                        alt={itemTitle}
                        category={item.category}
                        aspectClassName="w-12 h-12"
                      />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <p
                      className={`font-serif text-[15px] leading-snug font-semibold line-clamp-2 ${
                        active
                          ? 'text-[#BE123C] dark:text-[#FB7185]'
                          : 'text-[#111113] dark:text-[#F5F5F7]'
                      }`}
                    >
                      {itemTitle}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#63636A] dark:text-[#9A9AA2] tabular-nums truncate">
                      {item.sourceName} · {formatRelativeTime(item.publishedAt, language)}
                    </p>
                  </div>

                  <span
                    className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors ${
                      active
                        ? 'bg-[#BE123C] text-white dark:bg-[#FB7185] dark:text-[#111113]'
                        : 'liquid-glass-pill text-[#63636A] group-hover:text-[#111113] dark:text-[#9A9AA2] dark:group-hover:text-white'
                    }`}
                  >
                    {active && isPlaying ? (
                      <Pause className="h-3.5 w-3.5" fill="currentColor" />
                    ) : (
                      <Play className="h-3.5 w-3.5 translate-x-[0.5px]" fill="currentColor" />
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
