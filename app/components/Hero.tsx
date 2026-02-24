import { Play, Info, ChevronLeft, ChevronRight } from "lucide-react";
import { HeroSlide } from "~/data/catalog.server";
import { useState, useEffect } from "react";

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
    <div className="relative w-full h-[60vh] md:h-[85vh] overflow-hidden group">
      {/* Background Image mapped to slide changes (add key to trigger animation) */}
      <div
        key={slide.id}
        className="absolute inset-0 animate-in fade-in duration-1000"
      >
        <img
          src={slide.imageUrl}
          alt={slide.title}
          className="w-full h-full object-cover object-center scale-105"
        />
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#020617] via-[#020617]/40 to-transparent"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-[#020617]/90 via-[#020617]/40 to-transparent"></div>
      </div>

      {/* Content */}
      <div className="absolute inset-0 flex items-center px-4 md:px-12 pt-16 z-10">
        <div
          key={`content-${slide.id}`}
          className="max-w-2xl space-y-4 md:space-y-6 animate-in slide-in-from-left-8 fade-in duration-1000"
        >
          <h1 className="text-4xl md:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-amber-200 to-amber-600 drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)] tracking-tight">
            {slide.title}
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-sm md:text-base font-semibold text-gray-200">
            {underlying?.matchScore && (
              <span className="text-green-400 font-bold">
                {underlying.matchScore}% Match
              </span>
            )}
            {underlying?.year && <span>{underlying.year}</span>}
            {underlying?.rating && (
              <span className="border border-gray-400 px-2 py-0.5 rounded text-xs bg-black/40">
                {underlying.rating}
              </span>
            )}
            {slide.series?.seasons && (
              <span>{slide.series.seasons.length} Seasons</span>
            )}
          </div>

          <p className="text-gray-200 text-sm md:text-lg line-clamp-3 md:line-clamp-none drop-shadow-xl font-medium max-w-xl bg-black/20 p-2 rounded-lg backdrop-blur-sm border border-white/5">
            {slide.description}
          </p>

          <div className="flex items-center gap-4 pt-4">
            <button
              onClick={() => onPlay(slide)}
              className="flex items-center gap-2 bg-white text-black px-6 md:px-8 py-2 md:py-3 rounded-md font-bold hover:bg-amber-500 hover:text-white transition-all duration-300 shadow-lg hover:shadow-amber-500/20"
            >
              <Play size={24} fill="currentColor" />
              Play
            </button>
            <button
              onClick={() => onMoreInfo(slide)}
              className="flex items-center gap-2 bg-gray-500/40 backdrop-blur-md text-white px-6 md:px-8 py-2 md:py-3 rounded-md font-bold hover:bg-gray-500/60 transition-all duration-300 border border-white/30 shadow-lg"
            >
              <Info size={24} />
              More Info
            </button>
          </div>
        </div>
      </div>

      {/* Manual Controls (visible on hover) */}
      {slides.length > 1 && (
        <>
          <button
            onClick={prevSlide}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-black/20 text-white backdrop-blur-md border border-white/10 opacity-0 group-hover:opacity-100 hover:bg-black/50 transition duration-300 hidden md:block"
          >
            <ChevronLeft size={32} />
          </button>
          <button
            onClick={nextSlide}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-black/20 text-white backdrop-blur-md border border-white/10 opacity-0 group-hover:opacity-100 hover:bg-black/50 transition duration-300 hidden md:block"
          >
            <ChevronRight size={32} />
          </button>

          {/* Indicators */}
          <div className="absolute bottom-6 right-12 z-20 flex gap-2">
            {slides.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentIndex(i)}
                className={`transition-all duration-300 rounded-full bg-white ${
                  i === currentIndex
                    ? "w-6 h-2 opacity-100"
                    : "w-2 h-2 opacity-40 hover:opacity-80"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
