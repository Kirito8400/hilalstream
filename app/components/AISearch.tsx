import { useState, useEffect } from "react";
import { useFetcher } from "@remix-run/react";
import { X, Search, Sparkles, Loader2, ArrowRight } from "lucide-react";
import { Series, SearchResult } from "~/types";
import SeriesCard from "~/components/SeriesCard";

interface AISearchProps {
  isOpen: boolean;
  onClose: () => void;
  catalog: Series[];
  onSeriesClick: (series: Series) => void;
}

export default function AISearch({
  isOpen,
  onClose,
  catalog,
  onSeriesClick,
}: AISearchProps) {
  const [query, setQuery] = useState("");
  const fetcher = useFetcher<SearchResult[]>();
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setQuery("");
      setHasSearched(false);
    }
  }, [isOpen]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setHasSearched(true);
    fetcher.submit({ query }, { method: "POST", action: "/api/search" });
  };

  const getSeriesById = (id: string) => catalog.find((s) => s.id === id);
  const results: SearchResult[] = fetcher.data ?? [];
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
          <h2 className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-amber-200 to-amber-600 flex items-center justify-center gap-3">
            <Sparkles className="text-amber-500" />
            Hilal AI Search
          </h2>
          <p className="text-gray-400">
            Describe what you're in the mood for (e.g., "A historical drama with
            sword fights")
          </p>
        </div>

        <form onSubmit={handleSearch} className="relative w-full">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search HilalStream..."
            className="w-full bg-slate-800/50 border border-slate-700 text-white text-lg rounded-full py-4 pl-14 pr-14 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all placeholder:text-slate-500"
            autoFocus
          />
          <Search
            className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400"
            size={24}
          />
          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="absolute right-3 top-1/2 -translate-y-1/2 bg-amber-600 hover:bg-amber-500 text-white p-2 rounded-full disabled:opacity-50 transition-colors"
          >
            {loading ? (
              <Loader2 className="animate-spin" size={20} />
            ) : (
              <ArrowRight size={20} />
            )}
          </button>
        </form>

        <div className="min-h-[300px]">
          {loading && (
            <div className="flex flex-col items-center justify-center h-40 space-y-4">
              <Loader2 className="animate-spin text-amber-500" size={40} />
              <p className="text-gray-400 animate-pulse">
                Searching through stories...
              </p>
            </div>
          )}

          {!loading && hasSearched && results.length === 0 && (
            <div className="text-center text-gray-500 mt-12">
              No matches found. Try a different description.
            </div>
          )}

          {!loading && results.length > 0 && (
            <div className="space-y-6">
              <h3 className="text-xl text-white font-semibold">
                Recommended for you
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {results.map((res) => {
                  const series = getSeriesById(res.seriesId);
                  if (!series) return null;
                  return (
                    <div
                      key={res.seriesId}
                      className="flex gap-4 bg-slate-800/40 p-3 rounded-lg border border-slate-700 hover:border-amber-500/50 transition cursor-pointer group"
                      onClick={() => onSeriesClick(series)}
                    >
                      <div className="w-24 h-14 flex-shrink-0 rounded overflow-hidden">
                        <img
                          src={series.thumbnail}
                          alt={series.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-white font-bold truncate group-hover:text-amber-400 transition">
                          {series.title}
                        </h4>
                        <p className="text-xs text-amber-200/80 italic line-clamp-2 mt-1">
                          "{res.reason}"
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
