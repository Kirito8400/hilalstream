import { Play, Plus, ChevronLeft, ChevronRight } from "lucide-react";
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

  const nextSlide = () => setCurrentIndex((c) => (c + 1) % slides.length);
  const prevSlide = () =>
    setCurrentIndex((c) => (c - 1 + slides.length) % slides.length);

  return (
    <div className="relative w-full h-[75svh] md:h-[85vh] lg:h-screen lg:min-h-[700px] overflow-hidden font-sans bg-[#020617]">
      <AnimatePresence mode="sync">
        {/* Background Image */}
        <motion.div
          key={slide.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.5, ease: "easeInOut" }}
          className="absolute inset-0"
        >
          <img
            src={slide.imageUrl}
            alt={slide.title}
            className="w-full h-full object-cover object-top"
          />
          {/* Subtle blur overlay slightly darkening image */}
          <div className="absolute inset-0 bg-black/20" />
          {/* Gradients to fade into dark background at bottom and left */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#020617] via-[#020617]/50 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#020617] via-[#020617]/50 to-transparent" />
        </motion.div>
      </AnimatePresence>

      {/* Content */}
      <div className="absolute inset-0 flex flex-col justify-center px-6 md:px-12 pt-32 pb-24 z-10 w-full pointer-events-none">
        <AnimatePresence mode="popLayout">
          <motion.div
            key={`content-${slide.id}`}
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 30 }}
            transition={{
              duration: 0.8,
              ease: [0.16, 1, 0.3, 1],
              staggerChildren: 0.1,
              delayChildren: 0.2,
            }}
            className="w-full max-w-2xl pointer-events-auto"
          >
            {/* Live Tag */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-red-500/30 bg-red-500/10 backdrop-blur-sm">
                <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.8)]" />
                <span className="text-red-500 text-[10px] font-bold tracking-[0.2em] uppercase">
                  Live
                </span>
              </div>
            </motion.div>

            {/* Title - Bold, large */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-white tracking-tight leading-[1.1] mb-6 drop-shadow-xl"
            >
              {slide.title}
            </motion.h1>

            {/* Description */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-neutral-300 font-light text-sm md:text-base line-clamp-2 md:line-clamp-4 leading-relaxed max-w-xl mb-12"
            >
              {slide.description}
            </motion.p>

            {/* Actions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-6"
            >
              <button
                onClick={() => onPlay(slide)}
                className="bg-[#E5A93D] hover:bg-[#d69c36] text-black px-10 py-4 rounded-full transition-all duration-300 shadow-[0_0_20px_rgba(229,169,61,0.2)] hover:shadow-[0_0_30px_rgba(229,169,61,0.4)] active:scale-[0.98] outline-none flex items-center justify-center font-bold text-[13px] tracking-wide"
              >
                Watch Now
              </button>

              <button
                onClick={() => onMoreInfo(slide)}
                className="w-14 h-14 rounded-2xl border border-white/20 text-white flex items-center justify-center hover:bg-white/10 hover:border-white/40 transition-all duration-300 active:scale-[0.98] outline-none"
              >
                <Plus size={20} strokeWidth={1.5} />
              </button>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Manual Controls right side */}
      {slides.length > 1 && (
        <div className="absolute right-8 md:right-16 bottom-32 z-20 hidden md:flex gap-4">
          <button
            onClick={prevSlide}
            className="w-12 h-12 rounded-full border border-white/20 text-white flex items-center justify-center hover:border-[#E5A93D] hover:text-[#E5A93D] transition-colors duration-300 outline-none backdrop-blur-sm"
          >
            <ChevronLeft size={20} strokeWidth={1.5} />
          </button>
          <button
            onClick={nextSlide}
            className="w-12 h-12 rounded-full border border-white/20 text-white flex items-center justify-center hover:border-[#E5A93D] hover:text-[#E5A93D] transition-colors duration-300 outline-none backdrop-blur-sm"
          >
            <ChevronRight size={20} strokeWidth={1.5} />
          </button>
        </div>
      )}
    </div>
  );
}
