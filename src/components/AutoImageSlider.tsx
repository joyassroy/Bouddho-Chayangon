"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { ChevronLeft, ChevronRight, Images } from "lucide-react";

const subscribeReducedMotion = (cb: () => void) => {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

const getReducedMotionSnapshot = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const getReducedMotionServerSnapshot = () => false;

interface AutoImageSliderProps {
  images: string[];
  alt: string;
  aspectClass?: string;
  className?: string;
  href?: string;
  intervalMs?: number;
  overlayGradient?: boolean;
  showCounterBadge?: boolean;
  lang?: "bn" | "en";
  children?: React.ReactNode;
}

export function AutoImageSlider({
  images,
  alt,
  aspectClass = "aspect-[16/10]",
  className = "",
  href,
  intervalMs = 3800,
  overlayGradient = true,
  showCounterBadge = true,
  lang = "bn",
  children,
}: AutoImageSliderProps) {
  const safeImages = useMemo(() => {
    const clean = images.map((img) => img.trim()).filter(Boolean);
    return clean.length > 0 ? clean : ["/images/hero-stupa.jpg"];
  }, [images]);

  const count = safeImages.length;
  const hasMultiple = count > 1;
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );
  const [announcement, setAnnouncement] = useState("");
  const userInitiatedRef = useRef(false);

  const scrollToSlide = useCallback(
    (index: number, manual = false) => {
      const track = trackRef.current;
      if (!track || count <= 1) return;
      const wrapped = ((index % count) + count) % count;
      userInitiatedRef.current = manual;
      const targetSlide = track.children[wrapped] as HTMLElement | undefined;
      if (targetSlide) {
        track.scrollTo({
          left: targetSlide.offsetLeft,
          behavior: reducedMotion ? "auto" : "smooth",
        });
      }
      setActiveIndex(wrapped);
      if (manual) {
        setAnnouncement(
          lang === "bn"
            ? `ছবি ${wrapped + 1} / ${count}`
            : `Slide ${wrapped + 1} of ${count}`
        );
      }
    },
    [count, lang, reducedMotion]
  );

  // Sync active index on manual scroll / swipe
  useEffect(() => {
    const track = trackRef.current;
    if (!track || !hasMultiple) return;

    let rafId = 0;
    const handleScroll = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const width = track.clientWidth || 1;
        const nearest = Math.round(track.scrollLeft / width);
        const clamped = Math.max(0, Math.min(count - 1, nearest));
        setActiveIndex((prev) => (prev !== clamped ? clamped : prev));
      });
    };

    const handleSettle = () => {
      const width = track.clientWidth || 1;
      const nearest = Math.round(track.scrollLeft / width);
      const clamped = Math.max(0, Math.min(count - 1, nearest));
      setActiveIndex(clamped);
      if (userInitiatedRef.current) {
        setAnnouncement(
          lang === "bn"
            ? `ছবি ${clamped + 1} / ${count}`
            : `Slide ${clamped + 1} of ${count}`
        );
        userInitiatedRef.current = false;
      }
    };

    let debounceTimer: ReturnType<typeof setTimeout> | null = null;
    const onScrollOrSettle = () => {
      handleScroll();
      if (!("onscrollend" in window)) {
        if (debounceTimer) clearTimeout(debounceTimer);
        debounceTimer = setTimeout(handleSettle, 160);
      }
    };

    track.addEventListener("scroll", onScrollOrSettle, { passive: true });
    track.addEventListener("scrollend", handleSettle);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (debounceTimer) clearTimeout(debounceTimer);
      track.removeEventListener("scroll", onScrollOrSettle);
      track.removeEventListener("scrollend", handleSettle);
    };
  }, [count, hasMultiple, lang]);

  // Auto-sliding interval (pauses on hover, focus, or reduced-motion)
  useEffect(() => {
    if (!hasMultiple || isPaused || reducedMotion) return;
    const id = window.setInterval(() => {
      scrollToSlide(activeIndex + 1, false);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [activeIndex, hasMultiple, intervalMs, isPaused, reducedMotion, scrollToSlide]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label={alt}
      className={`relative overflow-hidden bg-[var(--surface-muted)] ${aspectClass} ${className}`}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsPaused(false);
        }
      }}
    >
      {/* Scrollable Snap Track */}
      <div
        ref={trackRef}
        tabIndex={hasMultiple ? 0 : undefined}
        role="group"
        aria-label={lang === "bn" ? "ছবির গ্যালারি" : "Image slides"}
        onKeyDown={(e) => {
          if (!hasMultiple) return;
          if (e.key === "ArrowRight") {
            e.preventDefault();
            scrollToSlide(activeIndex + 1, true);
          } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            scrollToSlide(activeIndex - 1, true);
          }
        }}
        className="bc-carousel-track w-full h-full"
      >
        {safeImages.map((src, idx) => {
          const imgNode = (
            <img
              src={src}
              alt={count > 1 ? `${alt} (${idx + 1}/${count})` : alt}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              loading={idx === 0 ? "eager" : "lazy"}
            />
          );

          return (
            <div
              key={`${src}-${idx}`}
              role="group"
              aria-roledescription="slide"
              aria-label={
                lang === "bn"
                  ? `${count}টির মধ্যে ${idx + 1}`
                  : `${idx + 1} of ${count}`
              }
              className="bc-carousel-slide relative w-full h-full"
            >
              {href ? (
                <Link href={href} className="block w-full h-full">
                  {imgNode}
                </Link>
              ) : (
                imgNode
              )}
            </div>
          );
        })}
      </div>

      {/* Subtle gradient scrim for legible badges/captions */}
      {overlayGradient && (
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-black/15" />
      )}

      {/* Slotted card overlays (badges, captions, etc.) */}
      {children}

      {/* Controls: Prev/Next & Marker Dots when multiple images exist */}
      {hasMultiple && (
        <>
          <div className="pointer-events-none absolute inset-y-0 inset-x-2 z-20 flex items-center justify-between">
            <button
              type="button"
              onClick={() => scrollToSlide(activeIndex - 1, true)}
              aria-label={lang === "bn" ? "আগের ছবি" : "Previous image"}
              className="pointer-events-auto w-8 h-8 rounded-full bg-black/55 hover:bg-black/80 text-white backdrop-blur-sm border border-white/20 flex items-center justify-center shadow-md transition-opacity sm:opacity-85 hover:opacity-100 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollToSlide(activeIndex + 1, true)}
              aria-label={lang === "bn" ? "পরের ছবি" : "Next image"}
              className="pointer-events-auto w-8 h-8 rounded-full bg-black/55 hover:bg-black/80 text-white backdrop-blur-sm border border-white/20 flex items-center justify-center shadow-md transition-opacity sm:opacity-85 hover:opacity-100 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {showCounterBadge && (
            <div className="pointer-events-none absolute bottom-3 left-3 z-20 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-black/65 text-white backdrop-blur-sm border border-white/15">
              <Images className="w-3 h-3 text-amber-300" />
              <span>
                {activeIndex + 1}/{count}
              </span>
            </div>
          )}

          <nav
            aria-label={lang === "bn" ? "ছবি নির্বাচন করুন" : "Choose an image"}
            className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1 bg-black/35 backdrop-blur-sm px-2 py-0.5 rounded-full"
          >
            {safeImages.map((_, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={idx}
                  type="button"
                  aria-current={active ? "true" : undefined}
                  aria-label={
                    lang === "bn"
                      ? `ছবি ${idx + 1} দেখুন`
                      : `Go to image ${idx + 1}`
                  }
                  onClick={() => scrollToSlide(idx, true)}
                  className="min-w-[24px] min-h-[24px] flex items-center justify-center cursor-pointer"
                >
                  <span
                    className={`block h-1.5 rounded-full transition-all duration-300 ${
                      active
                        ? "w-5 bg-[var(--saffron)] ring-1 ring-white/80"
                        : "w-1.5 bg-white/65 hover:bg-white"
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          <p className="visually-hidden" role="status" aria-live="polite">
            {announcement}
          </p>
        </>
      )}
    </section>
  );
}
