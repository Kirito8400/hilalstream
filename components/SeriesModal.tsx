import React, { useEffect, useState } from 'react';
import { Series, Episode } from '../types';
import { X, Play, Plus, ThumbsUp, Sparkles, Clock, Calendar } from 'lucide-react';
import { getSeriesTrivia } from '../services/geminiService';

interface SeriesModalProps {
  series: Series;
  onClose: () => void;
  onPlay: () => void;
}

const SeriesModal: React.FC<SeriesModalProps> = ({ series, onClose, onPlay }) => {
  const [trivia, setTrivia] = useState<string>("");
  const [loadingTrivia, setLoadingTrivia] = useState(false);
  const [selectedSeason, setSelectedSeason] = useState(1);

  // Lock body scroll when modal is open
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

  useEffect(() => {
    const fetchTrivia = async () => {
      setLoadingTrivia(true);
      const fact = await getSeriesTrivia(series);
      setTrivia(fact);
      setLoadingTrivia(false);
    };
    fetchTrivia();
  }, [series]);

  const currentSeason = series.seasons.find(s => s.number === selectedSeason) || series.seasons[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose}></div>

      {/* Modal Content */}
      <div className="relative w-full max-w-5xl h-[90vh] bg-[#0f172a] rounded-xl overflow-hidden shadow-2xl flex flex-col animate-in fade-in zoom-in duration-300">
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-20 bg-black/50 p-2 rounded-full text-white hover:bg-amber-600 transition-colors"
        >
          <X size={24} />
        </button>

        {/* Hero Section of Modal */}
        <div className="relative h-[400px] flex-shrink-0">
           <img src={series.heroImage} alt={series.title} className="w-full h-full object-cover" />
           <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a] via-[#0f172a]/20 to-transparent"></div>
           
           <div className="absolute bottom-0 left-0 p-8 w-full">
             <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">{series.title}</h2>
             
             <div className="flex items-center gap-4 mb-6">
                <button 
                  onClick={onPlay}
                  className="bg-amber-500 text-black px-8 py-2 rounded font-bold hover:bg-amber-600 hover:text-white transition flex items-center gap-2"
                >
                  <Play size={20} fill="currentColor" /> Play
                </button>
                <button className="border border-gray-400 p-2 rounded-full hover:border-white transition">
                  <Plus size={20} />
                </button>
                <button className="border border-gray-400 p-2 rounded-full hover:border-white transition">
                  <ThumbsUp size={20} />
                </button>
             </div>

             <div className="flex gap-4 text-sm font-semibold text-gray-300">
               <span className="text-green-400">{series.matchScore}% Match</span>
               <span>{series.year}</span>
               <span className="border border-gray-500 px-1 rounded text-xs py-0.5">{series.rating}</span>
               <span>{series.seasons.length} Seasons</span>
             </div>
           </div>
        </div>

        {/* Scrollable Details Section */}
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
           <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              
              {/* Left Column: Description & Metadata */}
              <div className="md:col-span-2 space-y-6">
                 <div className="flex items-start gap-4">
                    <p className="text-gray-300 text-lg leading-relaxed">{series.description}</p>
                 </div>

                 {/* AI Trivia Badge */}
                 <div className="bg-gradient-to-r from-amber-900/30 to-transparent border border-amber-900/50 p-4 rounded-lg flex gap-3 items-start">
                    <Sparkles className="text-amber-400 flex-shrink-0 mt-1" size={20} />
                    <div>
                      <h4 className="text-amber-400 font-bold text-sm mb-1">Hilal AI Trivia</h4>
                      <p className="text-amber-100/80 text-sm italic">
                        {loadingTrivia ? "Consulting the archives..." : trivia}
                      </p>
                    </div>
                 </div>

                 {/* Episodes List */}
                 <div className="mt-8">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-xl font-bold text-white">Episodes</h3>
                      <div className="relative">
                        <select 
                          className="bg-slate-800 text-white border border-slate-700 rounded px-3 py-1 text-sm focus:outline-none focus:border-amber-500 appearance-none pr-8"
                          value={selectedSeason}
                          onChange={(e) => setSelectedSeason(Number(e.target.value))}
                        >
                          {series.seasons.map(s => (
                            <option key={s.id} value={s.number}>Season {s.number}</option>
                          ))}
                        </select>
                         {/* Custom Arrow for select */}
                         <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-white">
                           <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4">
                       {currentSeason?.episodes.map((ep, idx) => (
                         <div 
                            key={ep.id} 
                            className="group flex gap-4 p-4 rounded-lg hover:bg-slate-800/50 transition cursor-pointer border-b border-slate-800 last:border-0"
                            onClick={onPlay}
                         >
                            <div className="text-xl text-gray-500 font-bold w-6 flex-shrink-0 flex items-center justify-center">
                              {idx + 1}
                            </div>
                            <div className="relative w-32 md:w-40 aspect-video flex-shrink-0 rounded overflow-hidden">
                              <img src={ep.thumbnail} alt={ep.title} className="w-full h-full object-cover group-hover:scale-110 transition duration-500" />
                              <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                                <Play size={24} fill="white" className="text-white" />
                              </div>
                            </div>
                            <div className="flex-1 min-w-0 flex flex-col justify-center">
                               <div className="flex justify-between items-baseline mb-1">
                                  <h4 className="text-white font-bold text-base truncate pr-4">{ep.title}</h4>
                                  <span className="text-xs text-gray-400 flex-shrink-0">{ep.duration}</span>
                               </div>
                               <p className="text-gray-400 text-xs md:text-sm line-clamp-2">{ep.description}</p>
                            </div>
                         </div>
                       ))}
                    </div>
                 </div>
              </div>

              {/* Right Column: Cast & Genres */}
              <div className="space-y-6">
                 <div>
                    <h4 className="text-gray-500 text-sm mb-2">Cast</h4>
                    <div className="flex flex-wrap gap-2">
                       {series.cast.map(c => (
                         <span key={c} className="text-gray-300 text-sm hover:text-white cursor-pointer transition">{c}</span>
                       ))}
                    </div>
                 </div>
                 <div>
                    <h4 className="text-gray-500 text-sm mb-2">Genres</h4>
                    <div className="flex flex-wrap gap-2">
                       {series.tags.map(t => (
                         <span key={t} className="text-gray-300 text-sm hover:text-white cursor-pointer transition">{t}</span>
                       ))}
                    </div>
                 </div>
                 <div>
                    <h4 className="text-gray-500 text-sm mb-2">This Show is...</h4>
                    <div className="flex flex-wrap gap-2">
                       <span className="text-gray-300 text-sm">Exciting</span>
                       <span className="text-gray-300 text-sm">Historical</span>
                       <span className="text-gray-300 text-sm">Epic</span>
                    </div>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default SeriesModal;
