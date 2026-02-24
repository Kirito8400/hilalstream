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
    <div className="fixed inset-0 z-50 bg-[#020617]/95 backdrop-blur-md flex flex-col items-center pt-20 px-4">
      <button
        onClick={onClose}
        className="absolute top-6 right-6 text-gray-400 hover:text-white transition"
      >
        <X size={32} />
      </button>

      <div className="w-full max-w-3xl space-y-8">
        <div className="text-center space-y-4">
          <h2 className="text-3xl md:text-4xl font-bold text-white flex items-center justify-center gap-3">
            Search
          </h2>
          <p className="text-gray-400">
            Find your favorite series, movies, actors, or genres.
          </p>
        </div>

        <div className="relative w-full">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search HilalStream..."
            className="w-full bg-slate-800/50 border border-slate-700 text-white text-lg rounded-full py-4 pl-14 pr-6 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all placeholder:text-slate-500"
            autoFocus
          />
          <Search
            className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400"
            size={24}
          />
          {loading && (
            <div className="absolute right-5 top-1/2 -translate-y-1/2">
              <Loader2 className="animate-spin text-amber-500" size={20} />
            </div>
          )}
        </div>

        <div className="min-h-[300px]">
          {!loading && results.length === 0 && (
            <div className="text-center text-gray-500 mt-12">
              No matches found. Try a different search term.
            </div>
          )}

          {results.length > 0 && (
            <div className="space-y-6">
              <h3 className="text-xl text-white font-semibold">
                {query.trim() === "" ? "Featured " : "Top Results"}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {results.map((hit) => (
                  <div
                    key={`${hit.type}-${hit.id}`}
                    className="flex gap-4 bg-slate-800/40 p-3 rounded-lg border border-slate-700 hover:border-amber-500/50 transition cursor-pointer group"
                    onClick={() => onResultClick(hit)}
                  >
                    <div className="w-24 h-14 flex-shrink-0 rounded overflow-hidden relative">
                      <img
                        src={hit.thumbnail}
                        alt={hit.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute bottom-1 right-1 bg-black/70 px-1 py-0.5 rounded text-[10px] text-white backdrop-blur-sm">
                        {hit.type === "movie" ? "Movie" : "Series"}
                      </div>
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-center">
                      <h4 className="text-white font-bold truncate group-hover:text-amber-400 transition">
                        {hit.title}
                      </h4>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {hit.year} • {hit.matchScore}% Match
                      </p>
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
