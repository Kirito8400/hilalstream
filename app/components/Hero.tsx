import { Play, Info, ChevronLeft, ChevronRight } from "lucide-react";
import { HeroSlide } from "~/data/catalog.server";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface HeroProps {
  slides: HeroSlide[];
  onMoreInfo: (slide: HeroSlide) => void;
  onPlay: (slide: HeroSlide) => void;
}

export default function Hero({ slides, onMoreInfo, onPlay }: HeroProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  // Auto-advance
  useEffect(() => {
    if (slides.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((curr) => (curr + 1) % slides.length);
    }, 7000);
    return () => clearInterval(interval);
  }, [slides.length, currentIndex]); // depend on currentIndex to reset timer on manual click

  if (!slides || slides.length === 0) return null;

  const slide = slides[currentIndex];
  const underlying = slide.movie || slide.series;

  const nextSlide = () => setCurrentIndex((c) => (c + 1) % slides.length);
  const prevSlide = () =>
    setCurrentIndex((c) => (c - 1 + slides.length) % slides.length);

  return (
    <div className="relative w-full h-[85svh] md:h-[90vh] lg:h-screen lg:min-h-[700px] overflow-hidden group font-sans">
      <AnimatePresence mode="sync">
        {/* Background Image mapped to slide changes */}
        <motion.div
          key={slide.id}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.5, ease: "easeInOut" }}
          className="absolute inset-0"
        >
          <img
            src={slide.imageUrl}
            alt={slide.title}
            className="w-full h-full object-cover object-center"
          />
          {/* Deep Cinematic Gradients */}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent"></div>
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/50 to-transparent"></div>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_transparent_0%,_black_100%)] opacity-60 pointer-events-none"></div>
        </motion.div>
      </AnimatePresence>

      {/* Content */}
      <div className="absolute inset-0 flex flex-col justify-end px-5 md:px-16 pb-28 md:pb-32 pt-24 z-10 w-full">
        <AnimatePresence mode="popLayout">
          <motion.div
            key={`content-${slide.id}`}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
            transition={{
              duration: 0.8,
              ease: [0.16, 1, 0.3, 1],
              staggerChildren: 0.1,
              delayChildren: 0.2,
            }}
            className="w-full max-w-3xl space-y-4 md:space-y-8"
          >
            {/* Tagline / Context */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-3 text-[10px] uppercase tracking-[0.3em] font-medium text-[#D4AF37]"
            >
              <span className="w-8 h-[1px] bg-[#D4AF37]" />
              <span>Feature Presentation</span>
            </motion.div>

            {/* Massive Typography */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl sm:text-5xl md:text-7xl lg:text-8xl font-serif font-light text-white tracking-tight leading-[1.1]"
            >
              {slide.title}
            </motion.h1>

            {/* Metadata */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-wrap items-center gap-3 md:gap-4 text-[10px] md:text-[11px] uppercase tracking-[0.15em] font-medium text-neutral-400"
            >
              {underlying?.matchScore && (
                <span className="text-[#D4AF37]">
                  {underlying.matchScore}% Match
                </span>
              )}
              {underlying?.year && <span>{underlying.year}</span>}
              {underlying?.rating && (
                <span className="border border-white/20 px-2 py-0.5 text-[9px] text-white">
                  {underlying.rating}
                </span>
              )}
              {slide.series?.seasons && (
                <span>{slide.series.seasons.length} Seasons</span>
              )}
            </motion.div>

            {/* Description */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-neutral-400 font-light text-sm md:text-lg lg:text-xl line-clamp-2 sm:line-clamp-3 md:line-clamp-4 leading-relaxed max-w-2xl"
            >
              {slide.description}
            </motion.p>

            {/* Actions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-wrap items-center gap-4 md:gap-6 pt-4"
            >
              {/* Primary "Stark White" Action */}
              <button
                onClick={() => onPlay(slide)}
                className="relative group overflow-hidden bg-white text-black px-6 py-3.5 md:px-10 md:py-4 transition-all duration-500 hover:shadow-[0_0_30px_rgba(255,255,255,0.15)] active:scale-[0.98] active:opacity-90 outline-none"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-[#BF953F] via-[#FCF6BA] to-[#B38728] opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="relative flex items-center justify-center gap-3">
                  <Play
                    size={18}
                    fill="currentColor"
                    className="relative z-10 transition-colors duration-500"
                  />
                  <span className="font-bold text-[11px] uppercase tracking-[0.2em] relative z-10 transition-colors duration-500">
                    Play Now
                  </span>
                </div>
              </button>

              {/* Secondary Ghost Action */}
              <button
                onClick={() => onMoreInfo(slide)}
                className="relative group overflow-hidden bg-transparent border border-white/20 text-white px-6 py-3.5 md:px-8 md:py-4 transition-all duration-500 hover:border-white active:scale-[0.98] active:opacity-90 outline-none"
              >
                <div className="flex items-center justify-center gap-3">
                  <Info
                    size={18}
                    className="text-neutral-400 group-hover:text-white transition-colors duration-500"
                  />
                  <span className="font-semibold text-[11px] uppercase tracking-[0.2em] text-neutral-400 group-hover:text-white transition-colors duration-500">
                    More Info
                  </span>
                </div>
              </button>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Manual Controls (visible on hover) */}
      {slides.length > 1 && (
        <>
          <button
            onClick={prevSlide}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-20 p-4 rounded-full bg-black/50 text-white backdrop-blur-xl border border-white/10 opacity-0 group-hover:opacity-100 hover:border-[#D4AF37]/50 hover:text-[#D4AF37] transition duration-500 hidden md:block outline-none"
          >
            <ChevronLeft size={24} strokeWidth={1.5} />
          </button>
          <button
            onClick={nextSlide}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-20 p-4 rounded-full bg-black/50 text-white backdrop-blur-xl border border-white/10 opacity-0 group-hover:opacity-100 hover:border-[#D4AF37]/50 hover:text-[#D4AF37] transition duration-500 hidden md:block outline-none"
          >
            <ChevronRight size={24} strokeWidth={1.5} />
          </button>

          {/* Minimalist Indicators */}
          <div className="absolute bottom-6 md:bottom-8 right-6 md:right-16 z-20 flex gap-2 md:gap-3">
            {slides.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentIndex(i)}
                className={`transition-all duration-500 h-[2px] outline-none ${
                  i === currentIndex
                    ? "w-8 bg-[#D4AF37]"
                    : "w-4 bg-white/30 hover:bg-white/60"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
