import { Calendar, MapPin, Play } from 'lucide-react';
import type { Activity, Language } from '../types';
import { ACTIVITY_CATEGORIES, pick, toBnDigits } from '../utils/format';
import { mediaToSlides, ProgramMediaSlider } from './ProgramMediaSlider';

interface ActivityCardProps {
  activity: Activity;
  lang: Language;
  onOpen: (slug: string) => void;
  showFeaturedLabel?: boolean;
  variant?: 'warm' | 'white';
}

export function ActivityCard({
  activity,
  lang,
  onOpen,
  showFeaturedLabel = false,
  variant = 'warm',
}: ActivityCardProps) {
  const imageSlides = mediaToSlides(activity.media).filter((m) => m.mediaType === 'image');
  const firstVideo = activity.media?.find((m) => m.mediaType === 'video')?.url || activity.videoUrl;
  const hasVideo = Boolean(firstVideo);
  const catMeta = ACTIVITY_CATEGORIES[activity.category];
  const categoryLabel = catMeta ? pick(lang, catMeta.bn, catMeta.en) : activity.category;
  const title = pick(lang, activity.titleBn, activity.titleEn);
  const summary = pick(lang, activity.summaryBn, activity.summaryEn);

  const bgClass = variant === 'white' ? 'bg-white' : 'bg-[#F9F8F4]';

  return (
    <article
      className={`group ${bgClass} rounded-xl border border-stone-200 overflow-hidden flex flex-col hover:border-[#14532D]/50 transition-colors`}
    >
      <div className="relative">
        {imageSlides.length > 0 ? (
          <>
            <ProgramMediaSlider
              slides={imageSlides}
              lang={lang}
              fallbackTitle={title}
              aspectClass="aspect-[4/3]"
              autoPlay={true}
              intervalMs={4200}
              showCaption={true}
            />
            {hasVideo && (
              <button
                type="button"
                onClick={() => onOpen(activity.slug)}
                className="absolute top-3 left-3 z-20 bg-black/75 hover:bg-[#14532D] text-white px-2.5 py-1 rounded text-xs inline-flex items-center gap-1 transition-colors"
              >
                <Play className="w-3 h-3" />
                <span>{pick(lang, 'ভিডিও আছে', 'Video')}</span>
              </button>
            )}
          </>
        ) : firstVideo ? (
          <div className="aspect-[4/3] w-full overflow-hidden bg-black relative">
            <video
              controls
              playsInline
              preload="metadata"
              poster="/assets/aistudio/dev_work_2.jpg"
              className="w-full h-full object-contain bg-black"
            >
              <source src={firstVideo} type="video/mp4" />
            </video>
          </div>
        ) : (
          <ProgramMediaSlider
            slides={[]}
            lang={lang}
            fallbackTitle={title}
            aspectClass="aspect-[4/3]"
          />
        )}
      </div>

      <button
        type="button"
        onClick={() => onOpen(activity.slug)}
        className="p-5 flex-1 flex flex-col justify-between space-y-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#14532D]"
      >
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
            <span className="font-semibold text-[#14532D]">{categoryLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 font-mono tabular-nums">
              <Calendar className="w-3 h-3" />
              {lang === 'bn' ? toBnDigits(activity.activityDate) : activity.activityDate}
            </span>
            {showFeaturedLabel && activity.isFeatured && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#B45309] font-medium">{pick(lang, 'বিশেষ কার্যক্রম', 'Featured')}</span>
              </>
            )}
          </div>
          <h3 className="text-lg font-bold text-[#1C1917] group-hover:text-[#14532D] transition-colors leading-snug">
            {title}
          </h3>
          <p className="text-sm text-stone-600 line-clamp-2 leading-relaxed">{summary}</p>
        </div>

        <div className="pt-3 border-t border-stone-200/80 flex items-center justify-between text-xs text-stone-500 w-full gap-2">
          <span className="inline-flex items-center gap-1 truncate">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            {activity.location}
          </span>
          <span className="font-semibold text-[#14532D] whitespace-nowrap shrink-0">
            {pick(lang, 'বিস্তারিত দেখুন →', 'View Details →')}
          </span>
        </div>
      </button>
    </article>
  );
}
