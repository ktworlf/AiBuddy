import { Bookmark, BookmarkCheck, Headphones, Share2 } from 'lucide-react';
import type { Language, NewsArticle } from '../types/news';
import { CATEGORY_LABELS, UI_TEXT, VERIFICATION_LABELS } from '../utils/i18n';
import { formatRelativeTime } from '../utils/newsLogic';
import { SafeImage } from './SafeImage';

interface ArticleCardProps {
  article: NewsArticle;
  language: Language;
  isSaved: boolean;
  isRead?: boolean;
  variant?: 'lead' | 'tile' | 'standard' | 'compact';
  onReadMore: (article: NewsArticle) => void;
  onToggleSave: (article: NewsArticle) => void;
  onListen: (article: NewsArticle) => void;
  onShare?: (article: NewsArticle) => void;
}

export function ArticleCard({
  article,
  language,
  isSaved,
  isRead = false,
  variant = 'standard',
  onReadMore,
  onToggleSave,
  onListen,
  onShare,
}: ArticleCardProps) {
  const t = UI_TEXT[language];
  const title = language === 'hi' ? article.titleHi || article.title : article.title;
  const summary =
    language === 'hi' ? article.hindiSummary || article.englishSummary : article.englishSummary;
  const categoryLabel = CATEGORY_LABELS[article.category]?.[language] || article.category;
  const verificationLabel = VERIFICATION_LABELS[article.verificationStatus]?.[language];
  const sourceCount = article.relatedSources?.length || 1;
  const timeLabel = formatRelativeTime(article.publishedAt, language);

  // 1) Compact 2-column iOS visual story tile (crisp continuous curves, zero mid-word clipping)
  if (variant === 'tile') {
    return (
      <article className="editorial-card group flex h-full flex-col overflow-hidden rounded-[22px] transition-all duration-200 hover:-translate-y-[1px] active:scale-[0.985]">
        <button
          type="button"
          onClick={() => onReadMore(article)}
          className="relative block w-full overflow-hidden text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#0A84FF]"
        >
          <SafeImage
            src={article.imageUrl}
            alt={title}
            category={article.category}
            aspectClassName="aspect-[16/11]"
          />
          {article.isBreaking && (
            <span className="ios-media-pill absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.05em] text-white">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF453A]" aria-hidden="true" />
              {t.breaking}
            </span>
          )}
        </button>

        <div className="flex flex-1 flex-col justify-between gap-2.5 p-3 sm:p-4">
          <div className="space-y-1.5">
            <p className="truncate text-[10px] sm:text-[10.5px] font-bold uppercase tracking-[0.04em] text-[#6C6C70] dark:text-[#EBEBF5]/60">
              {article.sourceName}
            </p>
            <button
              type="button"
              onClick={() => onReadMore(article)}
              className="block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A84FF] rounded"
            >
              <h3
                className={`font-serif text-[13px] sm:text-[15px] leading-[1.26] tracking-[-0.01em] font-semibold transition-colors group-hover:text-[#D70015] dark:group-hover:text-[#FF453A] ${
                  isRead
                    ? 'text-[#6C6C70] dark:text-[#8E8E93]'
                    : 'text-[#000000] dark:text-[#FFFFFF]'
                }`}
              >
                {title}
              </h3>
            </button>
          </div>

          <div className="flex items-center justify-between pt-2 border-t editorial-rule text-[10.5px] text-[#6C6C70] dark:text-[#EBEBF5]/60">
            <span className="tabular-nums truncate">{timeLabel}</span>
            <button
              type="button"
              onClick={() => onToggleSave(article)}
              aria-label={isSaved ? `Remove saved article: ${title}` : `Save article: ${title}`}
              className="inline-flex h-6.5 w-6.5 items-center justify-center rounded-full hover:bg-black/[0.06] dark:hover:bg-white/[0.12] shrink-0 transition-colors"
            >
              {isSaved ? (
                <BookmarkCheck className="h-3.5 w-3.5 text-[#D70015] dark:text-[#FF453A]" />
              ) : (
                <Bookmark className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>
      </article>
    );
  }

  // 2) Authentic iOS grouped inset row: crisp label left, rounded continuous thumbnail right
  if (variant === 'compact') {
    return (
      <article className="group flex flex-col gap-2 py-3.5 sm:py-4 border-b editorial-rule last:border-b-0 transition-colors">
        <div className="flex items-start justify-between gap-3.5">
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-[#6C6C70] dark:text-[#EBEBF5]/60">
              {article.isBreaking && (
                <>
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#D70015] dark:bg-[#FF453A]" aria-hidden="true" />
                  <span className="font-bold text-[#D70015] dark:text-[#FF453A]">
                    {t.breaking}
                  </span>
                  <span aria-hidden="true">·</span>
                </>
              )}
              <span className="font-semibold tracking-[-0.005em] text-[#1C1C1E] dark:text-[#F2F2F7] truncate max-w-[165px]">
                {article.sourceName}
              </span>
              <span aria-hidden="true">·</span>
              <span>{categoryLabel}</span>
            </div>

            <button
              type="button"
              onClick={() => onReadMore(article)}
              className="block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A84FF] rounded"
            >
              <h3
                className={`font-serif text-[15px] sm:text-[16px] leading-[1.28] tracking-[-0.012em] font-semibold line-clamp-3 transition-colors group-hover:text-[#D70015] dark:group-hover:text-[#FF453A] ${
                  isRead
                    ? 'text-[#6C6C70] dark:text-[#8E8E93]'
                    : 'text-[#000000] dark:text-[#FFFFFF]'
                }`}
              >
                {title}
              </h3>
            </button>
          </div>

          {article.imageUrl && (
            <button
              type="button"
              onClick={() => onReadMore(article)}
              aria-label={title}
              className="shrink-0 overflow-hidden rounded-[14px] ring-[0.5px] ring-black/8 dark:ring-white/12 transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A84FF]"
            >
              <SafeImage
                src={article.imageUrl}
                alt={title}
                category={article.category}
                aspectClassName="w-[84px] h-[84px] sm:w-[96px] sm:h-[78px]"
              />
            </button>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 text-[11px] text-[#6C6C70] dark:text-[#EBEBF5]/60">
          <span className="tabular-nums">
            {timeLabel}
            {sourceCount > 1 && (
              <>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span className="font-semibold text-[#1C1C1E] dark:text-[#EBEBF5]">
                  {sourceCount} {t.sources}
                </span>
              </>
            )}
          </span>

          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => onToggleSave(article)}
              aria-label={isSaved ? `Remove saved article: ${title}` : `Save article: ${title}`}
              className="inline-flex h-7 w-7 items-center justify-center rounded-full hover:bg-black/[0.06] hover:text-[#000000] dark:hover:bg-white/[0.12] dark:hover:text-white transition-colors"
            >
              {isSaved ? (
                <BookmarkCheck className="h-3.5 w-3.5 text-[#D70015] dark:text-[#FF453A]" />
              ) : (
                <Bookmark className="h-3.5 w-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => onListen(article)}
              aria-label={`${t.listenAction}: ${title}`}
              className="inline-flex h-7 w-7 items-center justify-center rounded-full hover:bg-black/[0.06] hover:text-[#000000] dark:hover:bg-white/[0.12] dark:hover:text-white transition-colors"
            >
              <Headphones className="h-3.5 w-3.5" />
            </button>
            {onShare && (
              <button
                type="button"
                onClick={() => onShare(article)}
                aria-label={`${language === 'hi' ? 'साझा करें' : 'Share'}: ${title}`}
                className="inline-flex h-7 w-7 items-center justify-center rounded-full hover:bg-black/[0.06] hover:text-[#000000] dark:hover:bg-white/[0.12] dark:hover:text-white transition-colors"
              >
                <Share2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </article>
    );
  }

  // 3) Commanding iOS Featured Hero Card (continuous 26px corners + floating frosted photo badge)
  if (variant === 'lead') {
    return (
      <article className="editorial-card group overflow-hidden rounded-[26px] transition-all duration-200 active:scale-[0.992]">
        <button
          type="button"
          onClick={() => onReadMore(article)}
          className="relative block w-full overflow-hidden text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#0A84FF]"
        >
          <SafeImage
            src={article.imageUrl}
            alt={title}
            category={article.category}
            aspectClassName="aspect-[16/10]"
          />
          {/* Subtle bottom vignette inside photo for magazine polish */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/45 via-black/15 to-transparent"
          />
          {/* Floating iOS frosted glass kicker badge inside hero media */}
          <div className="pointer-events-none absolute left-3.5 top-3.5 sm:left-4 sm:top-4 flex items-center gap-1.5">
            {article.isBreaking ? (
              <span className="ios-media-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.05em] text-white">
                <span className="h-1.5 w-1.5 rounded-full bg-[#FF453A]" aria-hidden="true" />
                {t.breaking}
              </span>
            ) : null}
            <span className="ios-media-pill inline-flex items-center rounded-full px-3 py-1 text-[10.5px] font-semibold tracking-[0.02em] text-white/95">
              {categoryLabel}
            </span>
          </div>
          {sourceCount > 1 && (
            <span className="ios-media-pill pointer-events-none absolute bottom-3.5 right-3.5 sm:bottom-4 sm:right-4 rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold text-white/95 tabular-nums">
              {sourceCount} {t.sources}
            </span>
          )}
        </button>

        <div className="p-4 sm:p-6 space-y-3">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] text-[#6C6C70] dark:text-[#EBEBF5]/60">
            <span className="font-bold text-[#1C1C1E] dark:text-[#FFFFFF]">{article.sourceName}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{timeLabel}</span>
            {verificationLabel && (
              <>
                <span aria-hidden="true" className="hidden sm:inline">·</span>
                <span className="hidden sm:inline font-medium text-[#6C6C70] dark:text-[#EBEBF5]/60">
                  {verificationLabel}
                </span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => onReadMore(article)}
            className="block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A84FF] rounded"
          >
            <h2
              className={`font-serif text-[23px] sm:text-[31px] leading-[1.14] font-semibold tracking-[-0.024em] transition-colors group-hover:text-[#D70015] dark:group-hover:text-[#FF453A] ${
                isRead
                  ? 'text-[#6C6C70] dark:text-[#8E8E93]'
                  : 'text-[#000000] dark:text-[#FFFFFF]'
              }`}
            >
              {title}
            </h2>
          </button>

          <p className="line-clamp-2 sm:line-clamp-3 text-[14.5px] leading-[1.56] text-[#3C3C43] dark:text-[#EBEBF5]/78">
            {summary}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t editorial-rule">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onReadMore(article)}
                className="inline-flex h-9 items-center rounded-full bg-[#000000] px-4.5 text-xs font-semibold text-white transition-transform active:scale-95 hover:bg-[#1C1C1E] dark:bg-[#FFFFFF] dark:text-[#000000] dark:hover:bg-[#E5E5EA]"
              >
                {t.readMore}
              </button>
              <button
                type="button"
                onClick={() => onToggleSave(article)}
                aria-label={isSaved ? `Remove saved article: ${title}` : `Save article: ${title}`}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-black/[0.04] px-3 text-xs font-semibold text-[#1C1C1E] transition-colors hover:bg-black/[0.08] dark:bg-white/[0.08] dark:text-[#F2F2F7] dark:hover:bg-white/[0.14]"
              >
                {isSaved ? (
                  <BookmarkCheck className="h-3.5 w-3.5 text-[#D70015] dark:text-[#FF453A]" />
                ) : (
                  <Bookmark className="h-3.5 w-3.5" />
                )}
                <span>{isSaved ? t.saved : t.save}</span>
              </button>
              <button
                type="button"
                onClick={() => onListen(article)}
                aria-label={`${t.listenAction}: ${title}`}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-black/[0.04] px-3 text-xs font-semibold text-[#1C1C1E] transition-colors hover:bg-black/[0.08] dark:bg-white/[0.08] dark:text-[#F2F2F7] dark:hover:bg-white/[0.14]"
              >
                <Headphones className="h-3.5 w-3.5" />
                <span>{t.listenAction}</span>
              </button>
            </div>

            {onShare && (
              <button
                type="button"
                onClick={() => onShare(article)}
                aria-label={`${language === 'hi' ? 'साझा करें' : 'Share'}: ${title}`}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/[0.04] text-[#1C1C1E] transition-colors hover:bg-black/[0.08] dark:bg-white/[0.08] dark:text-[#F2F2F7] dark:hover:bg-white/[0.14]"
              >
                <Share2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </article>
    );
  }

  // 4) Elevated iOS grid card (Explore view)
  return (
    <article className="editorial-card group flex h-full flex-col overflow-hidden rounded-[22px] transition-all duration-200 hover:-translate-y-[2px] active:scale-[0.985]">
      {article.imageUrl && (
        <button
          type="button"
          onClick={() => onReadMore(article)}
          className="relative block w-full overflow-hidden text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#0A84FF]"
        >
          <SafeImage
            src={article.imageUrl}
            alt={title}
            category={article.category}
            aspectClassName="aspect-[16/10]"
          />
          <span className="ios-media-pill pointer-events-none absolute left-3 top-3 rounded-full px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.02em] text-white">
            {article.isBreaking ? t.breaking : categoryLabel}
          </span>
        </button>
      )}

      <div className="flex flex-1 flex-col justify-between gap-3 p-4 sm:p-4.5">
        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold text-[#6C6C70] dark:text-[#EBEBF5]/60">
            {article.sourceName}
          </p>

          <button
            type="button"
            onClick={() => onReadMore(article)}
            className="block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A84FF] rounded"
          >
            <h3
              className={`font-serif text-[17.5px] leading-[1.26] tracking-[-0.014em] font-semibold line-clamp-3 transition-colors group-hover:text-[#D70015] dark:group-hover:text-[#FF453A] ${
                isRead
                  ? 'text-[#6C6C70] dark:text-[#8E8E93]'
                  : 'text-[#000000] dark:text-[#FFFFFF]'
              }`}
            >
              {title}
            </h3>
          </button>

          <p className="line-clamp-2 text-[13.5px] leading-[1.52] text-[#3C3C43] dark:text-[#EBEBF5]/75">
            {summary}
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 pt-2.5 border-t editorial-rule text-[11px] text-[#6C6C70] dark:text-[#EBEBF5]/60">
          <span className="tabular-nums">{timeLabel}</span>

          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => onToggleSave(article)}
              aria-label={isSaved ? `Remove saved article: ${title}` : `Save article: ${title}`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-black/[0.06] hover:text-[#000000] dark:hover:bg-white/[0.12] dark:hover:text-white transition-colors"
            >
              {isSaved ? (
                <BookmarkCheck className="h-3.5 w-3.5 text-[#D70015] dark:text-[#FF453A]" />
              ) : (
                <Bookmark className="h-3.5 w-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => onListen(article)}
              aria-label={`${t.listenAction}: ${title}`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-black/[0.06] hover:text-[#000000] dark:hover:bg-white/[0.12] dark:hover:text-white transition-colors"
            >
              <Headphones className="h-3.5 w-3.5" />
            </button>
            {onShare && (
              <button
                type="button"
                onClick={() => onShare(article)}
                aria-label={`${language === 'hi' ? 'साझा करें' : 'Share'}: ${title}`}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-black/[0.06] hover:text-[#000000] dark:hover:bg-white/[0.12] dark:hover:text-white transition-colors"
              >
                <Share2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
