import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import type { Language, MediaItem } from '../types';
import { pick, toBnDigits } from '../utils/format';
import { ResilientImage } from './ResilientImage';

export interface SlideEntry {
  id?: number | string;
  url: string;
  mediaType?: 'image' | 'video';
  captionBn?: string | null;
  captionEn?: string | null;
  tagBn?: string;
  tagEn?: string;
}

interface ProgramMediaSliderProps {
  slides: SlideEntry[];
  lang: Language;
  fallbackTitle: string;
  aspectClass?: string;
  autoPlay?: boolean;
  intervalMs?: number;
  showCaption?: boolean;
  showThumbnails?: boolean;
  showPlayToggle?: boolean;
  onActiveChange?: (index: number) => void;
  activeIndexOverride?: number;
}

export function mediaToSlides(media: MediaItem[] = []): SlideEntry[] {
  const sorted = [...media].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  const images = sorted.filter((m) => m.mediaType === 'image');
  if (images.length > 0) {
    return images.map((m) => ({
      id: m.id,
      url: m.url,
      mediaType: 'image',
      captionBn: m.captionBn,
      captionEn: m.captionEn,
    }));
  }
  return sorted.map((m) => ({
    id: m.id,
    url: m.url,
    mediaType: m.mediaType,
    captionBn: m.captionBn,
    captionEn: m.captionEn,
  }));
}

export function ProgramMediaSlider({
  slides,
  lang,
  fallbackTitle,
  aspectClass = 'aspect-[4/3]',
  autoPlay = true,
  intervalMs = 3800,
  showCaption = true,
  showThumbnails = false,
  showPlayToggle = false,
  onActiveChange,
  activeIndexOverride,
}: ProgramMediaSliderProps) {
  const [internalIndex, setInternalIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [userPlaying, setUserPlaying] = useState(autoPlay);
  const touchStartX = useRef<number | null>(null);

  const count = slides.length;
  const activeIndex =
    activeIndexOverride !== undefined
      ? Math.max(0, Math.min(activeIndexOverride, Math.max(0, count - 1)))
      : Math.max(0, Math.min(internalIndex, Math.max(0, count - 1)));

  const setSlide = useCallback(
    (nextIndex: number) => {
      if (count <= 0) return;
      const wrapped = ((nextIndex % count) + count) % count;
      setInternalIndex(wrapped);
      onActiveChange?.(wrapped);
    },
    [count, onActiveChange]
  );

  useEffect(() => {
    setInternalIndex(0);
  }, [count]);

  useEffect(() => {
    if (!userPlaying || isPaused || count <= 1) return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const timer = window.setInterval(() => {
      setInternalIndex((prev) => {
        const next = (prev + 1) % count;
        onActiveChange?.(next);
        return next;
      });
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [userPlaying, isPaused, count, intervalMs, onActiveChange]);

  const handlePrev = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setSlide(activeIndex - 1);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setSlide(activeIndex + 1);
  };

  const handleDotClick = (e: React.MouseEvent, idx: number) => {
    e.preventDefault();
    e.stopPropagation();
    setSlide(idx);
  };

  const handleTogglePlay = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setUserPlaying((p) => !p);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (count <= 1) return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setSlide(activeIndex - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setSlide(activeIndex + 1);
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || count <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = touchStartX.current - endX;
    if (Math.abs(delta) > 36) {
      if (delta > 0) setSlide(activeIndex + 1);
      else setSlide(activeIndex - 1);
    }
    touchStartX.current = null;
  };

  if (count === 0) {
    return (
      <div className={`${aspectClass} w-full overflow-hidden bg-stone-100 relative`}>
        <ResilientImage src={null} alt={fallbackTitle} fallbackTitle={fallbackTitle} className="w-full h-full object-cover" />
      </div>
    );
  }

  const currentSlide = slides[activeIndex];
  const activeCaption = pick(lang, currentSlide?.captionBn || '', currentSlide?.captionEn || '');
  const activeTag = currentSlide?.tagBn || currentSlide?.tagEn ? pick(lang, currentSlide.tagBn || '', currentSlide.tagEn || '') : '';

  return (
    <div className="space-y-3">
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label={fallbackTitle}
        tabIndex={count > 1 ? 0 : undefined}
        onKeyDown={handleKeyDown}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocus={() => setIsPaused(true)}
        onBlur={() => setIsPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className={`${aspectClass} w-full overflow-hidden bg-stone-900 relative group/slider focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D]`}
      >
        <div
          className="flex h-full w-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform"
          style={{ transform: `translateX(-${activeIndex * 100}%)` }}
        >
          {slides.map((slide, idx) => {
            const slideAlt = pick(lang, slide.captionBn || fallbackTitle, slide.captionEn || fallbackTitle);
            return (
              <div key={slide.id ?? `${slide.url}-${idx}`} className="w-full h-full shrink-0 relative bg-stone-900">
                {slide.mediaType === 'video' ? (
                  <video
                    src={slide.url}
                    controls
                    playsInline
                    preload="metadata"
                    className="w-full h-full object-contain bg-black"
                  />
                ) : (
                  <ResilientImage
                    src={slide.url}
                    alt={slideAlt}
                    fallbackTitle={fallbackTitle}
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Top-right slide counter & play/pause control */}
        {count > 1 && (
          <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5">
            {showPlayToggle && (
              <button
                type="button"
                onClick={handleTogglePlay}
                aria-label={userPlaying ? pick(lang, 'স্লাইড থামান', 'Pause slideshow') : pick(lang, 'স্লাইড চালান', 'Play slideshow')}
                className="w-8 h-8 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center backdrop-blur-xs transition-colors"
              >
                {userPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
              </button>
            )}
            <div className="px-2.5 py-1 rounded-full bg-black/65 text-white text-[11px] font-mono tabular-nums backdrop-blur-xs">
              {lang === 'bn' ? `${toBnDigits(activeIndex + 1)} / ${toBnDigits(count)}` : `${activeIndex + 1} / ${count}`}
            </div>
          </div>
        )}

        {/* Top-left optional category/program tag for hero multi-program slider */}
        {activeTag && (
          <div className="absolute top-3 left-3 z-20 px-2.5 py-1 rounded-md bg-[#14532D]/90 text-white text-xs font-medium backdrop-blur-xs">
            {activeTag}
          </div>
        )}

        {/* Left / Right navigation arrows */}
        {count > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label={pick(lang, 'আগের ছবি', 'Previous slide')}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/55 hover:bg-black/80 text-white flex items-center justify-center transition-opacity duration-150 opacity-90 sm:opacity-0 sm:group-hover/slider:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label={pick(lang, 'পরের ছবি', 'Next slide')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/55 hover:bg-black/80 text-white flex items-center justify-center transition-opacity duration-150 opacity-90 sm:opacity-0 sm:group-hover/slider:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}

        {/* Bottom contrast scrim with caption and dot indicators */}
        {(count > 1 || (showCaption && activeCaption)) && currentSlide?.mediaType !== 'video' && (
          <div className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/80 via-black/40 to-transparent pt-8 pb-3 px-3.5 flex flex-col gap-2 pointer-events-none">
            {showCaption && activeCaption && (
              <p className="text-xs text-white/95 font-medium leading-snug line-clamp-2 drop-shadow-xs">
                {activeCaption}
              </p>
            )}
            {count > 1 && (
              <div className="flex items-center gap-1.5 pointer-events-auto">
                {slides.map((_, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={(e) => handleDotClick(e, idx)}
                      aria-label={pick(lang, `ছবি ${toBnDigits(idx + 1)}`, `Slide ${idx + 1}`)}
                      aria-current={isActive ? 'true' : undefined}
                      className="py-1.5 px-0.5 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white rounded-full"
                    >
                      <span
                        className={`block h-1.5 rounded-full transition-all duration-200 ${
                          isActive ? 'w-5 bg-white' : 'w-1.5 bg-white/50 hover:bg-white/80'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Optional thumbnail strip */}
      {showThumbnails && count > 1 && (
        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {slides.map((slide, idx) => (
            <button
              key={slide.id ?? idx}
              type="button"
              onClick={() => setSlide(idx)}
              className={`w-24 h-16 rounded-lg overflow-hidden shrink-0 border-2 transition-all ${
                idx === activeIndex
                  ? 'border-[#14532D] opacity-100'
                  : 'border-transparent opacity-65 hover:opacity-100'
              }`}
              aria-label={pick(lang, `ছবি ${toBnDigits(idx + 1)} দেখুন`, `View slide ${idx + 1}`)}
            >
              <ResilientImage
                src={slide.url}
                alt={pick(lang, slide.captionBn || fallbackTitle, slide.captionEn || fallbackTitle)}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
