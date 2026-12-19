import { useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  Headphones,
  Loader2,
  Share2,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { Language, NewsArticle, SummaryLength } from '../types/news';
import { CATEGORY_LABELS, UI_TEXT, VERIFICATION_LABELS } from '../utils/i18n';
import { formatRelativeTime, isSafeHttpUrl } from '../utils/newsLogic';
import { SafeImage } from './SafeImage';

interface ArticleModalProps {
  article: NewsArticle | null;
  language: Language;
  isSaved: boolean;
  onClose: () => void;
  onToggleSave: (article: NewsArticle) => void;
  onListen: (article: NewsArticle) => void;
  onShare: (article: NewsArticle) => void;
  onUpdateSummary: (
    articleId: string,
    payload: { englishSummary: string; hindiSummary: string }
  ) => void;
  hasPrev?: boolean;
  hasNext?: boolean;
  onNavigate?: (direction: 'prev' | 'next') => void;
}

const FONT_SIZES = ['text-[15px]', 'text-[16.5px]', 'text-[18.5px]'] as const;

export function ArticleModal({
  article,
  language,
  isSaved,
  onClose,
  onToggleSave,
  onListen,
  onShare,
  onUpdateSummary,
  hasPrev = false,
  hasNext = false,
  onNavigate,
}: ArticleModalProps) {
  const [viewLang, setViewLang] = useState<Language>(language);
  const [summaryLength, setSummaryLength] = useState<SummaryLength>('standard');
  const [loadingAi, setLoadingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiNotice, setAiNotice] = useState<string | null>(null);
  const [fontStep, setFontStep] = useState<number>(1);
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setViewLang(language);
    setAiError(null);
    setAiNotice(null);
    setScrollProgress(0);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [article?.id, language]);

  useEffect(() => {
    if (!article) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft' && hasPrev && onNavigate) onNavigate('prev');
      else if (e.key === 'ArrowRight' && hasNext && onNavigate) onNavigate('next');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [article, onClose, hasPrev, hasNext, onNavigate]);

  if (!article) return null;

  const t = UI_TEXT[viewLang];
  const title = viewLang === 'hi' ? article.titleHi || article.title : article.title;
  const summary =
    viewLang === 'hi'
      ? article.hindiSummary || article.englishSummary
      : article.englishSummary;
  const wordCount = (title + ' ' + summary).trim().split(/\s+/).filter(Boolean).length;
  const readMinutes = Math.max(1, Math.ceil(wordCount / 180));
  const safeUrl = isSafeHttpUrl(article.sourceUrl) ? article.sourceUrl : null;
  const sources =
    article.relatedSources && article.relatedSources.length > 0
      ? article.relatedSources
      : [
          {
            name: article.sourceName,
            url: article.sourceUrl,
            publishedAt: article.publishedAt,
          },
        ];

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    if (max <= 0) {
      setScrollProgress(100);
      return;
    }
    setScrollProgress(Math.min(100, Math.max(0, (el.scrollTop / max) * 100)));
  };

  const handleGenerateSummary = async () => {
    setLoadingAi(true);
    setAiError(null);
    setAiNotice(null);
    try {
      const resp = await fetch('/api/ai/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          articleId: article.id,
          title: article.title,
          description: article.description || article.englishSummary,
          sourceName: article.sourceName,
          length: summaryLength,
        }),
      });
      const json = (await resp.json()) as {
        englishSummary?: string;
        hindiSummary?: string;
        error?: string;
        cached?: boolean;
      };
      if (!resp.ok) {
        setAiError(json.error || 'Unable to generate summary right now.');
        return;
      }
      if (json.englishSummary && json.hindiSummary) {
        onUpdateSummary(article.id, {
          englishSummary: json.englishSummary,
          hindiSummary: json.hindiSummary,
        });
        setAiNotice(
          viewLang === 'hi'
            ? json.cached
              ? 'कैश्ड AI सारांश लोड किया गया।'
              : 'नया द्विभाषी AI सारांश तैयार हो गया।'
            : json.cached
            ? 'Loaded cached Gemini summary.'
            : 'Updated with fresh Gemini bilingual summary.'
        );
      }
    } catch {
      setAiError(
        viewLang === 'hi'
          ? 'सारांश सेवा अभी उपलब्ध नहीं है।'
          : 'AI summary service is temporarily unavailable.'
      );
    } finally {
      setLoadingAi(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="article-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-[28px] sm:rounded-[28px] border border-black/[0.08] bg-white shadow-2xl dark:border-white/[0.12] dark:bg-[#1C1C1E]"
      >
        {/* Sticky liquid-glass reader header */}
        <div className="sticky top-0 z-10 border-b liquid-glass-bar">
          {/* Reading progress hairline */}
          <div className="h-[2.5px] w-full bg-transparent" aria-hidden="true">
            <div
              className="h-full bg-[#BE123C] transition-[width] duration-150 dark:bg-[#FB7185]"
              style={{ width: `${scrollProgress}%` }}
            />
          </div>

          <div className="flex items-center justify-between gap-2 px-4 sm:px-5 py-2.5">
            <div className="flex items-center gap-1.5 text-xs text-[#63636A] dark:text-[#9A9AA2] truncate">
              <span className="font-bold text-[#BE123C] dark:text-[#FB7185]">
                {CATEGORY_LABELS[article.category]?.[viewLang] || article.category}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{formatRelativeTime(article.publishedAt, viewLang)}</span>
              <span aria-hidden="true" className="hidden sm:inline">·</span>
              <span className="hidden sm:inline tabular-nums">
                {viewLang === 'hi' ? `${readMinutes} मिनट` : `${readMinutes} min read`}
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {/* Font size toggle (A- / A+) */}
              <div
                className="flex items-center rounded-full border border-[#DDE1E7] bg-[#F8F9FB] p-0.5 text-[11px] font-semibold dark:border-[#2E323A] dark:bg-[#1E2126]"
                aria-label={viewLang === 'hi' ? 'अक्षर आकार' : 'Text size'}
              >
                <button
                  type="button"
                  onClick={() => setFontStep((s) => Math.max(0, s - 1))}
                  disabled={fontStep === 0}
                  aria-label={viewLang === 'hi' ? 'अक्षर छोटा करें' : 'Decrease text size'}
                  className="px-2 py-0.5 rounded-full text-[#374151] hover:bg-white disabled:opacity-35 dark:text-[#D1D5DB] dark:hover:bg-[#2A2E35]"
                >
                  A-
                </button>
                <button
                  type="button"
                  onClick={() => setFontStep((s) => Math.min(FONT_SIZES.length - 1, s + 1))}
                  disabled={fontStep === FONT_SIZES.length - 1}
                  aria-label={viewLang === 'hi' ? 'अक्षर बड़ा करें' : 'Increase text size'}
                  className="px-2 py-0.5 rounded-full text-[#374151] hover:bg-white disabled:opacity-35 dark:text-[#D1D5DB] dark:hover:bg-[#2A2E35]"
                >
                  A+
                </button>
              </div>

              {/* Language switcher */}
              <div className="flex rounded-full border border-[#DDE1E7] bg-[#F8F9FB] p-0.5 text-[11px] font-semibold dark:border-[#2E323A] dark:bg-[#1E2126]">
                <button
                  type="button"
                  onClick={() => setViewLang('en')}
                  className={`px-2.5 py-0.5 rounded-full transition-colors ${
                    viewLang === 'en'
                      ? 'bg-[#111827] text-white dark:bg-[#F3F4F6] dark:text-[#111827]'
                      : 'text-[#6B7280] dark:text-[#9CA3AF]'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setViewLang('hi')}
                  className={`px-2.5 py-0.5 rounded-full transition-colors ${
                    viewLang === 'hi'
                      ? 'bg-[#111827] text-white dark:bg-[#F3F4F6] dark:text-[#111827]'
                      : 'text-[#6B7280] dark:text-[#9CA3AF]'
                  }`}
                >
                  हिं
                </button>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label={t.close}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#4B5563] hover:bg-[#F3F4F6] dark:text-[#D1D5DB] dark:hover:bg-[#262A32]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="px-5 py-5 sm:px-7 space-y-5">
          {article.imageUrl && (
            <SafeImage
              src={article.imageUrl}
              alt={title}
              category={article.category}
              aspectClassName="aspect-[16/9]"
              className="rounded-xl"
            />
          )}

          <div className="space-y-2.5">
            <h2
              id="article-modal-title"
              className="font-serif text-2xl sm:text-[28px] leading-[1.2] font-semibold text-[#111827] dark:text-[#F3F4F6]"
            >
              {title}
            </h2>
            <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
              <span className="font-medium text-[#374151] dark:text-[#D1D5DB]">
                {article.sourceName}
              </span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              {new Date(article.publishedAt).toLocaleString(
                viewLang === 'hi' ? 'hi-IN' : 'en-IN',
                { dateStyle: 'medium', timeStyle: 'short' }
              )}
              {article.dataMode === 'demo' && (
                <>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{t.demoLabel}</span>
                </>
              )}
            </p>
          </div>

          {/* Reading prose with adjustable font size */}
          <div className="max-w-prose">
            <p
              className={`${FONT_SIZES[fontStep]} leading-[1.78] text-[#1F2937] transition-all dark:text-[#E5E7EB]`}
            >
              {summary}
            </p>
          </div>

          {/* AI Summary length selector + server Gemini trigger */}
          <div className="border-y border-[#ECEEF2] py-4 space-y-3 dark:border-[#252830]">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-1 rounded-full bg-[#F3F4F6] p-1 dark:bg-[#22252B]">
                {(['short', 'standard', 'detailed'] as SummaryLength[]).map((len) => (
                  <button
                    key={len}
                    type="button"
                    onClick={() => setSummaryLength(len)}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                      summaryLength === len
                        ? 'bg-white text-[#111827] shadow-xs dark:bg-[#111827] dark:text-[#F3F4F6]'
                        : 'text-[#6B7280] hover:text-[#111827] dark:text-[#9CA3AF]'
                    }`}
                  >
                    {t.summaryLength[len]}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleGenerateSummary}
                disabled={loadingAi}
                className="inline-flex h-9 items-center gap-2 rounded-full border border-[#1E3A8A]/25 bg-[#1E3A8A]/8 px-3.5 text-xs font-semibold text-[#1E3A8A] transition-colors hover:bg-[#1E3A8A]/14 disabled:opacity-60 dark:border-[#60A5FA]/30 dark:bg-[#60A5FA]/12 dark:text-[#60A5FA]"
              >
                {loadingAi && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {loadingAi ? t.summarizing : t.generateAiSummary}
              </button>
            </div>
            {aiError && (
              <p className="text-xs text-[#B91C1C] dark:text-[#FCA5A5]">{aiError}</p>
            )}
            {aiNotice && (
              <p className="text-xs text-[#15803D] dark:text-[#86EFAC]">{aiNotice}</p>
            )}
          </div>

          {/* Action row */}
          <div className="flex flex-wrap items-center gap-2">
            {safeUrl && (
              <a
                href={safeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-full bg-[#1E3A8A] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8] dark:bg-[#60A5FA] dark:text-[#0B1120]"
              >
                <span>{t.openOriginal}</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}
            <button
              type="button"
              onClick={() => onToggleSave(article)}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#DDE1E7] px-3.5 text-xs font-semibold text-[#111827] transition-colors hover:bg-[#F3F4F6] dark:border-[#2C2F36] dark:text-[#F3F4F6] dark:hover:bg-[#24272D]"
            >
              {isSaved ? (
                <BookmarkCheck className="h-3.5 w-3.5 text-[#1E3A8A] dark:text-[#60A5FA]" />
              ) : (
                <Bookmark className="h-3.5 w-3.5" />
              )}
              <span>{isSaved ? t.saved : t.save}</span>
            </button>
            <button
              type="button"
              onClick={() => onListen(article)}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#DDE1E7] px-3.5 text-xs font-semibold text-[#111827] transition-colors hover:bg-[#F3F4F6] dark:border-[#2C2F36] dark:text-[#F3F4F6] dark:hover:bg-[#24272D]"
            >
              <Headphones className="h-3.5 w-3.5" />
              <span>{t.listenAction}</span>
            </button>
            <button
              type="button"
              onClick={async () => {
                try {
                  const text = `${title}\n\n${summary}\n\n— ${article.sourceName}${safeUrl ? `\n${safeUrl}` : ''}`;
                  await navigator.clipboard.writeText(text);
                  setCopiedSummary(true);
                  window.setTimeout(() => setCopiedSummary(false), 2000);
                } catch {
                  // ignore clipboard restriction
                }
              }}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#DDE1E7] px-3.5 text-xs font-semibold text-[#111827] transition-colors hover:bg-[#F3F4F6] dark:border-[#2C2F36] dark:text-[#F3F4F6] dark:hover:bg-[#24272D]"
            >
              {copiedSummary ? (
                <Check className="h-3.5 w-3.5 text-[#15803D] dark:text-[#86EFAC]" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>
                {copiedSummary
                  ? viewLang === 'hi'
                    ? 'कॉपी हुआ'
                    : 'Copied'
                  : viewLang === 'hi'
                  ? 'सारांश कॉपी'
                  : 'Copy summary'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => onShare(article)}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#DDE1E7] px-3.5 text-xs font-semibold text-[#111827] transition-colors hover:bg-[#F3F4F6] dark:border-[#2C2F36] dark:text-[#F3F4F6] dark:hover:bg-[#24272D]"
            >
              <Share2 className="h-3.5 w-3.5" />
              <span>{viewLang === 'hi' ? 'साझा करें' : 'Share'}</span>
            </button>
          </div>

          {/* Source Transparency */}
          <div className="rounded-xl bg-[#F5F6F8] p-4 space-y-2.5 dark:bg-[#1E2126]">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#111827] dark:text-[#F3F4F6]">
              <ShieldCheck className="h-4 w-4 text-[#1E3A8A] dark:text-[#60A5FA]" aria-hidden="true" />
              <span>
                {viewLang === 'hi' ? 'स्रोत पारदर्शिता' : 'Source Transparency'}
                {' · '}
                {VERIFICATION_LABELS[article.verificationStatus]?.[viewLang]}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-[#6B7280] dark:text-[#9CA3AF]">
              {viewLang === 'hi'
                ? 'AI स्वतः किसी खबर के पूर्ण सत्य या असत्य होने का दावा नहीं करता। हम हमेशा मूल प्रकाशक, प्रकाशन समय और संबंधित रिपोर्टिंग दिखाते हैं।'
                : 'AI summarization organizes facts from publishers rather than declaring stories universally true or false. Always inspect original reporting below.'}
            </p>
            <ul className="divide-y divide-[#E6E8EC] border-t border-[#E6E8EC] dark:divide-[#2A2D34] dark:border-[#2A2D34]">
              {sources.map((src, idx) => {
                const href = isSafeHttpUrl(src.url) ? src.url : null;
                return (
                  <li key={`${src.name}-${idx}`} className="flex items-center justify-between py-2 text-xs">
                    <span className="font-medium text-[#111827] dark:text-[#F3F4F6]">{src.name}</span>
                    <div className="flex items-center gap-3 text-[#6B7280] dark:text-[#9CA3AF]">
                      <span className="tabular-nums">{formatRelativeTime(src.publishedAt, viewLang)}</span>
                      {href && (
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold text-[#1E3A8A] hover:underline dark:text-[#60A5FA]"
                        >
                          {viewLang === 'hi' ? 'स्रोत' : 'Link'}
                        </a>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Previous / Next story navigation */}
          {onNavigate && (hasPrev || hasNext) && (
            <div className="flex items-center justify-between gap-3 pt-2 border-t editorial-rule">
              <button
                type="button"
                disabled={!hasPrev}
                onClick={() => onNavigate('prev')}
                className="inline-flex h-10 items-center gap-1.5 rounded-full liquid-glass-pill px-4 text-xs font-semibold text-[#111113] transition-opacity disabled:opacity-35 dark:text-[#F5F5F7]"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                <span>{viewLang === 'hi' ? 'पिछली खबर' : 'Previous story'}</span>
              </button>
              <button
                type="button"
                disabled={!hasNext}
                onClick={() => onNavigate('next')}
                className="inline-flex h-10 items-center gap-1.5 rounded-full liquid-glass-pill px-4 text-xs font-semibold text-[#111113] transition-opacity disabled:opacity-35 dark:text-[#F5F5F7]"
              >
                <span>{viewLang === 'hi' ? 'अगली खबर' : 'Next story'}</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
