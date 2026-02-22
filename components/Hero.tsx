import React from 'react';
import { Series } from '../types';
import { Play, Info } from 'lucide-react';

interface HeroProps {
  series: Series;
  onMoreInfo: (series: Series) => void;
  onPlay: () => void;
}

const Hero: React.FC<HeroProps> = ({ series, onMoreInfo, onPlay }) => {
  return (
    <div className="relative w-full h-[60vh] md:h-[85vh] overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0">
        <img 
          src={series.heroImage} 
          alt={series.title} 
          className="w-full h-full object-cover object-center"
        />
        {/* Gradient Overlay - Hilal Style (Dark bottom, slight vignette) */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#020617] via-[#020617]/40 to-transparent"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-[#020617]/90 via-transparent to-transparent"></div>
      </div>

      {/* Content */}
      <div className="absolute inset-0 flex items-center px-4 md:px-12 pt-16">
        <div className="max-w-2xl space-y-4 md:space-y-6 animate-fade-in-up">
           {/* Series Logo Placeholder or Title */}
           <h1 className="text-4xl md:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-amber-200 to-amber-600 drop-shadow-lg tracking-tight">
             {series.title}
           </h1>

           <div className="flex items-center gap-4 text-sm md:text-base font-semibold text-gray-200">
             <span className="text-green-400">{series.matchScore}% Match</span>
             <span>{series.year}</span>
             <span className="border border-gray-400 px-2 py-0.5 rounded text-xs">{series.rating}</span>
             <span>{series.seasons.length} Seasons</span>
           </div>

           <p className="text-gray-300 text-sm md:text-lg line-clamp-3 md:line-clamp-none drop-shadow-md">
             {series.description}
           </p>

           <div className="flex items-center gap-4 pt-4">
             <button 
                onClick={onPlay}
                className="flex items-center gap-2 bg-white text-black px-6 md:px-8 py-2 md:py-3 rounded-md font-bold hover:bg-amber-500 hover:text-white transition-all duration-300"
             >
               <Play size={24} fill="currentColor" />
               Play
             </button>
             <button 
                onClick={() => onMoreInfo(series)}
                className="flex items-center gap-2 bg-gray-500/30 backdrop-blur-sm text-white px-6 md:px-8 py-2 md:py-3 rounded-md font-bold hover:bg-gray-500/50 transition-all duration-300 border border-white/20"
             >
               <Info size={24} />
               More Info
             </button>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;
