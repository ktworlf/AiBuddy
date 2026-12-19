import { ExternalLink, Play } from 'lucide-react';
import type { DataMode, Language, YouTubeVideo } from '../types/news';
import { UI_TEXT } from '../utils/i18n';
import { formatRelativeTime, formatViewCount, isSafeHttpUrl } from '../utils/newsLogic';
import { SafeImage } from './SafeImage';

interface YouTubeSectionProps {
  videos: YouTubeVideo[];
  dataMode: DataMode;
  fetchedAt: string;
  language: Language;
}

export function YouTubeSection({
  videos,
  dataMode,
  fetchedAt,
  language,
}: YouTubeSectionProps) {
  const t = UI_TEXT[language];

  return (
    <section
      aria-labelledby="youtube-trending-heading"
      className="editorial-card rounded-[26px] p-4 sm:p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b editorial-rule mb-5">
        <div>
          <h2
            id="youtube-trending-heading"
            className="font-sans text-[19px] sm:text-[21px] font-extrabold tracking-[-0.025em] text-[#111113] dark:text-[#F5F5F7]"
          >
            {t.youtubeTrending}
          </h2>
          <p className="mt-0.5 text-xs text-[#63636A] dark:text-[#9A9AA2] tabular-nums">
            {t.fetchedAt}: {formatRelativeTime(fetchedAt, language)}
            <span className="mx-1.5" aria-hidden="true">·</span>
            {dataMode === 'live'
              ? t.liveLabel
              : dataMode === 'cached'
              ? t.cachedLabel
              : t.demoLabel}
          </p>
        </div>
        <a
          href="https://www.youtube.com/feed/trending"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#BE123C] hover:underline dark:text-[#FB7185]"
        >
          <span>{language === 'hi' ? 'YouTube पर देखें' : 'Open YouTube'}</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {videos.map((video) => {
          const safeHref = isSafeHttpUrl(video.videoUrl) ? video.videoUrl : 'https://www.youtube.com/';
          return (
            <a
              key={video.videoId}
              href={safeHref}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A8A]"
            >
              <div className="relative overflow-hidden rounded-2xl">
                <SafeImage
                  src={video.thumbnailUrl}
                  alt={video.title}
                  category={video.category}
                  aspectClassName="aspect-video"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-black/15 transition-colors group-hover:bg-black/30">
                  <span className="liquid-glass flex h-10 w-10 items-center justify-center rounded-full text-[#111113] transition-transform group-hover:scale-105 dark:text-white">
                    <Play className="h-4 w-4 ml-0.5 fill-current" aria-hidden="true" />
                  </span>
                </div>
              </div>
              <div className="flex flex-col gap-0.5">
                <h3 className="font-serif text-[14.5px] leading-snug font-semibold text-[#111113] line-clamp-2 group-hover:text-[#BE123C] transition-colors dark:text-[#F5F5F7] dark:group-hover:text-[#FB7185]">
                  {video.title}
                </h3>
                <p className="text-[11px] text-[#63636A] dark:text-[#9A9AA2] tabular-nums">
                  {video.channelName}
                  {video.viewCount !== undefined && (
                    <>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      {formatViewCount(video.viewCount, language)}
                    </>
                  )}
                </p>
              </div>
            </a>
          );
        })}
      </div>
    </section>
  );
}
