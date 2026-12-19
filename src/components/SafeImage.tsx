import { useState } from 'react';
import { Newspaper, Globe, Cpu, Briefcase, Trophy, FlaskConical, BookOpen, Film, Leaf } from 'lucide-react';
import type { NewsCategory } from '../types/news';

interface SafeImageProps {
  src?: string;
  alt: string;
  category?: NewsCategory | string;
  className?: string;
  aspectClassName?: string;
}

function getCategoryGlyph(category?: string) {
  switch (category) {
    case 'World':
      return Globe;
    case 'Technology':
    case 'AI':
      return Cpu;
    case 'Business':
      return Briefcase;
    case 'Sports':
      return Trophy;
    case 'Science':
      return FlaskConical;
    case 'Education':
      return BookOpen;
    case 'Entertainment':
      return Film;
    case 'Environment':
      return Leaf;
    default:
      return Newspaper;
  }
}

export function SafeImage({
  src,
  alt,
  category,
  className = '',
  aspectClassName = 'aspect-[16/10]',
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);
  const Icon = getCategoryGlyph(category);

  if (!src || failed) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#F2F2F7] via-[#E5E5EA] to-[#D1D1D6] dark:from-[#2C2C2E] dark:via-[#1C1C1E] dark:to-[#141416] text-[#6C6C70] dark:text-[#98989D] ${aspectClassName} ${className}`}
        role="img"
        aria-label={alt}
      >
        <div
          className="absolute inset-0 opacity-40 dark:opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 25%, rgba(10,132,255,0.16), transparent 52%), radial-gradient(circle at 80% 80%, rgba(255,55,95,0.10), transparent 48%)',
          }}
        />
        <Icon className="relative h-7 w-7 opacity-65 mb-2" strokeWidth={1.5} />
        {category && (
          <span className="relative text-xs font-medium tracking-wide opacity-80">
            {category}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#E5E5EA] dark:bg-[#2C2C2E] ${aspectClassName} ${className}`}>
      <img
        src={src}
        alt={alt}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035]"
      />
    </div>
  );
}
