import { ArrowLeft, Calendar, ExternalLink, MapPin } from 'lucide-react';
import { useEffect, useState } from 'react';
import { mediaToSlides, ProgramMediaSlider } from '../components/ProgramMediaSlider';
import { useAppContext } from '../context/AppContext';
import type { Activity } from '../types';
import { ACTIVITY_CATEGORIES, pick, toBnDigits } from '../utils/format';

export function ActivityDetailPage({ slug }: { slug: string }) {
  const { lang, navigate } = useAppContext();
  const [activity, setActivity] = useState<Activity | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        setLoading(true);
        const res = await fetch(`/api/public/activities/${encodeURIComponent(slug)}`);
        if (!res.ok) {
          if (active) setActivity(null);
          return;
        }
        const data = await res.json();
        if (active) {
          setActivity(data.activity);
          setActiveSlide(0);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12 space-y-6 animate-pulse">
        <div className="h-8 w-40 bg-stone-200 rounded" />
        <div className="h-96 bg-stone-200 rounded-xl" />
      </div>
    );
  }

  if (!activity) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-bold text-stone-900">
          {pick(lang, 'কার্যক্রমটি খুঁজে পাওয়া যায়নি', 'Activity Not Found')}
        </h1>
        <button
          type="button"
          onClick={() => navigate('/activities')}
          className="px-5 py-2.5 bg-[#14532D] text-white text-sm font-semibold rounded-lg"
        >
          {pick(lang, 'সকল কার্যক্রমে ফিরে যান', 'Back to Activities')}
        </button>
      </div>
    );
  }

  const imageSlides = mediaToSlides(activity.media);
  const videos = activity.media?.filter((m) => m.mediaType === 'video') || [];
  const catMeta = ACTIVITY_CATEGORIES[activity.category];
  const catLabel = catMeta ? pick(lang, catMeta.bn, catMeta.en) : activity.category;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <button
        type="button"
        onClick={() => navigate('/activities')}
        className="inline-flex items-center gap-2 text-sm font-semibold text-[#14532D] hover:underline"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>{pick(lang, 'সকল কার্যক্রমে ফিরে যান', 'Back to All Activities')}</span>
      </button>

      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3 text-xs text-stone-600">
          <span className="font-semibold text-[#14532D]">{catLabel}</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1 font-mono tabular-nums">
            <Calendar className="w-3.5 h-3.5" />
            {lang === 'bn' ? toBnDigits(activity.activityDate) : activity.activityDate}
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5" />
            {activity.location}
          </span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-bold text-[#1C1917] leading-tight">
          {pick(lang, activity.titleBn, activity.titleEn)}
        </h1>
      </div>

      {imageSlides.length > 0 && (
        <div className="rounded-2xl overflow-hidden border border-stone-200 bg-white p-3 sm:p-4">
          <div className="rounded-xl overflow-hidden">
            <ProgramMediaSlider
              slides={imageSlides}
              lang={lang}
              fallbackTitle={pick(lang, activity.titleBn, activity.titleEn)}
              aspectClass="aspect-[16/10]"
              autoPlay={true}
              intervalMs={4200}
              showCaption={true}
              showThumbnails={true}
              showPlayToggle={true}
              activeIndexOverride={activeSlide}
              onActiveChange={setActiveSlide}
            />
          </div>
        </div>
      )}

      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-stone-200 space-y-4">
        <p className="text-base sm:text-lg font-medium text-stone-800 leading-relaxed">
          {pick(lang, activity.summaryBn, activity.summaryEn)}
        </p>
        <div className="border-t border-stone-100 pt-4 text-sm sm:text-base text-stone-700 leading-loose whitespace-pre-line">
          {pick(lang, activity.descriptionBn, activity.descriptionEn)}
        </div>
      </div>

      {(videos.length > 0 || activity.videoUrl) && (
        <div className="bg-white p-6 rounded-2xl border border-stone-200 space-y-4">
          <h2 className="text-lg font-bold text-[#1C1917]">{pick(lang, 'ভিডিও ডকুমেন্টেশন', 'Video Documentation')}</h2>
          {videos.map((v, idx) => (
            <div key={v.id ?? idx} className="space-y-2">
              <video controls playsInline preload="metadata" className="w-full rounded-xl bg-black max-h-[480px]">
                <source src={v.url} type="video/mp4" />
              </video>
              {(v.captionBn || v.captionEn) && (
                <p className="text-xs italic text-stone-500">{pick(lang, v.captionBn || '', v.captionEn || '')}</p>
              )}
            </div>
          ))}

          {activity.videoUrl && !videos.some((v) => v.url === activity.videoUrl) && (
            activity.videoUrl.match(/\.(mp4|webm)(\?|$)/i) ? (
              <video controls playsInline preload="metadata" className="w-full rounded-xl bg-black max-h-[480px]">
                <source src={activity.videoUrl} type="video/mp4" />
              </video>
            ) : (
              <a
                href={activity.videoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#14532D] text-white text-sm font-semibold rounded-lg hover:bg-[#0F3F22]"
              >
                <ExternalLink className="w-4 h-4" />
                <span>{pick(lang, 'ভিডিও লিংক দেখুন', 'Watch External Video')}</span>
              </a>
            )
          )}
        </div>
      )}
    </div>
  );
}
