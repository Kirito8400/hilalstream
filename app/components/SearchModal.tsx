import { useState, useEffect } from "react";
import { useFetcher } from "@remix-run/react";
import { X, Search, Loader2 } from "lucide-react";
import { SearchHit } from "~/types";

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onResultClick: (hit: SearchHit) => void;
}

export default function SearchModal({
  isOpen,
  onClose,
  onResultClick,
}: SearchModalProps) {
  const [query, setQuery] = useState("");
  const fetcher = useFetcher<SearchHit[]>();

  // Reset when closed
  useEffect(() => {
    if (!isOpen) {
      setQuery("");
    }
  }, [isOpen]);

  // Handle Debounced Search logic
  useEffect(() => {
    if (!isOpen) return;

    // We don't want to run fetch immediately when typing, so we debounce
    const timeoutId = setTimeout(() => {
      // Regardless of whether query is empty or not, our API handles returning
      // either real results or featured content.
      fetcher.load(`/api/search?q=${encodeURIComponent(query.trim())}`);
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [query, isOpen]); // Only re-run if query or isOpen changes

  const results: SearchHit[] = fetcher.data ?? [];
  const loading = fetcher.state !== "idle";

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-2xl flex flex-col items-center pt-[calc(env(safe-area-inset-top)+2rem)] md:pt-[calc(env(safe-area-inset-top)+3rem)] px-5 md:px-6 font-sans overflow-auto md:overflow-hidden pb-20">
      <button
        onClick={onClose}
        className="absolute top-[calc(env(safe-area-inset-top)+1rem)] right-4 md:right-8 text-neutral-500 hover:text-white transition-colors duration-300 p-3 outline-none active:scale-95"
      >
        <X size={28} className="md:w-8 md:h-8" strokeWidth={1.5} />
      </button>

      <div className="w-full max-w-4xl space-y-8 md:space-y-12 pb-12">
        <div className="text-center space-y-4 md:space-y-6">
          <div className="flex items-center justify-center gap-3">
            <span className="w-8 h-[1px] bg-[#D4AF37]" />
            <span className="text-[10px] uppercase tracking-[0.3em] font-medium text-[#D4AF37]">
              Discovery
            </span>
            <span className="w-8 h-[1px] bg-[#D4AF37]" />
          </div>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-serif font-light text-white tracking-tight">
            Search
          </h2>
        </div>

        <div className="relative w-full max-w-2xl mx-auto group">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Find Titles, Genres..."
            className="w-full bg-transparent border-b-2 border-white/20 text-white text-xl md:text-2xl lg:text-3xl font-light py-4 md:py-6 pl-10 md:pl-14 pr-10 md:pr-12 focus:outline-none focus:border-[#D4AF37] transition-all placeholder:text-neutral-700 tracking-wide"
            autoFocus
          />
          <Search
            className="absolute left-0 top-1/2 -translate-y-1/2 text-neutral-500 group-focus-within:text-[#D4AF37] transition-colors duration-300 w-6 h-6 md:w-8 md:h-8"
            strokeWidth={1.5}
          />
          {loading && (
            <div className="absolute right-0 top-1/2 -translate-y-1/2">
              <Loader2 className="animate-spin text-[#D4AF37] w-5 h-5 md:w-6 md:h-6" />
            </div>
          )}
        </div>

        <div className="w-full max-w-3xl mx-auto">
          {!loading && results.length === 0 && (
            <div className="text-center text-neutral-600 mt-12 md:mt-20 font-light text-lg md:text-xl tracking-wide">
              No results found for "{query}".
            </div>
          )}

          {results.length > 0 && (
            <div className="space-y-6 md:space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
              <h3 className="text-[10px] uppercase tracking-[0.2em] font-medium text-neutral-500 mb-4 md:mb-6">
                {query.trim() === "" ? "Featured Selections" : "Top Matches"}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
                {results.map((hit) => (
                  <div
                    key={`${hit.type}-${hit.id}`}
                    className="flex gap-4 md:gap-6 bg-transparent p-3 md:p-4 border border-white/5 hover:border-white/20 active:scale-[0.98] transition-all duration-300 cursor-pointer group"
                    onClick={() => onResultClick(hit)}
                  >
                    <div className="w-20 h-28 sm:w-28 sm:h-16 flex-shrink-0 relative overflow-hidden bg-neutral-900 border border-white/5 group-hover:border-[#D4AF37]/30 transition-colors">
                      <img
                        src={hit.thumbnail}
                        alt={hit.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] brightness-75 group-hover:brightness-100"
                      />
                      <div className="absolute inset-0 bg-black/20" />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-center">
                      <h4 className="text-white font-serif tracking-tight text-lg md:text-xl truncate group-hover:text-[#D4AF37] transition-colors duration-300 line-clamp-2 white-space-normal">
                        {hit.title}
                      </h4>
                      <div className="flex flex-wrap items-center gap-2 mt-2 text-[9px] uppercase tracking-[0.1em] text-neutral-500">
                        <span>{hit.year}</span>
                        <span className="w-1 h-1 bg-white/20 rounded-full" />
                        <span className="text-[#D4AF37]">
                          {hit.matchScore}%
                        </span>
                        <span className="w-1 h-1 bg-white/20 rounded-full" />
                        <span>{hit.type === "movie" ? "Film" : "Series"}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
