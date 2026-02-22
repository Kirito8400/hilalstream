import React, { useRef } from 'react';
import { Series } from '../types';
import SeriesCard from './SeriesCard';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface ContentRowProps {
  title: string;
  series: Series[];
  onSeriesClick: (series: Series) => void;
  isPortrait?: boolean;
}

const ContentRow: React.FC<ContentRowProps> = ({ title, series, onSeriesClick, isPortrait = false }) => {
  const rowRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (rowRef.current) {
      const { scrollLeft, clientWidth } = rowRef.current;
      const scrollTo = direction === 'left' ? scrollLeft - clientWidth / 2 : scrollLeft + clientWidth / 2;
      rowRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
    }
  };

  if (series.length === 0) return null;

  return (
    <div className="py-8 px-4 md:px-12 relative group/row">
      <h2 className="text-xl md:text-2xl font-bold text-white mb-4 flex items-center gap-2">
        <span className="w-1 h-6 bg-amber-500 rounded-full"></span>
        {title}
      </h2>
      
      <div className="relative">
        <button 
          onClick={() => scroll('left')}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-20 bg-black/50 p-2 rounded-full text-white opacity-0 group-hover/row:opacity-100 hover:bg-amber-600 transition-all disabled:opacity-0 -ml-4"
        >
          <ChevronLeft size={24} />
        </button>

        <div 
          ref={rowRef}
          className="flex gap-4 overflow-x-auto no-scrollbar py-4 px-1 scroll-smooth"
        >
          {series.map(item => (
            <SeriesCard 
              key={item.id} 
              series={item} 
              onClick={onSeriesClick}
              variant={isPortrait ? 'portrait' : 'landscape'}
            />
          ))}
        </div>

        <button 
           onClick={() => scroll('right')}
           className="absolute right-0 top-1/2 -translate-y-1/2 z-20 bg-black/50 p-2 rounded-full text-white opacity-0 group-hover/row:opacity-100 hover:bg-amber-600 transition-all -mr-4"
        >
          <ChevronRight size={24} />
        </button>
      </div>
    </div>
  );
};

export default ContentRow;
