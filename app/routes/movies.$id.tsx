import { useState } from "react";
import { json } from "@remix-run/node";
import type { LoaderFunctionArgs, MetaFunction } from "@remix-run/node";
import { useLoaderData, useNavigate } from "@remix-run/react";
import { getCatalog, getMovieById } from "~/data/catalog.server";
import VideoPlayer from "~/components/VideoPlayer";
import Navbar from "~/components/Navbar";
import AISearch from "~/components/AISearch";
import { Plus, ThumbsUp, Play } from "lucide-react";
import { Series } from "~/types"; // Search still uses Series

export const meta: MetaFunction<typeof loader> = ({ data }) => [
  {
    title: data ? `${data.movie.title} — HilalStream` : "Movie — HilalStream",
  },
  { name: "description", content: data?.movie.description ?? "" },
];

export async function loader({ params }: LoaderFunctionArgs) {
  const id = params.id;
  if (!id) throw new Response("Not Found", { status: 404 });

  const movie = await getMovieById(id);
  if (!movie) throw new Response("Movie not found", { status: 404 });

  const catalog = await getCatalog(); // For global search

  return json({ movie, catalog });
}

export default function MoviePage() {
  const { movie, catalog } = useLoaderData<typeof loader>();
  const navigate = useNavigate();
  const [isPlaying, setIsPlaying] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#020617] text-white">
      <Navbar onSearchClick={() => setIsSearchOpen(true)} />

      {!isPlaying ? (
        <div className="pt-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 animate-in fade-in zoom-in-95 duration-500 pb-24">
          {/* Hero Section of Page */}
          <div className="relative w-full h-[50vh] md:h-[60vh] rounded-2xl overflow-hidden shadow-2xl mt-6 flex-shrink-0">
            <img
              src={movie.heroImage || movie.poster}
              alt={movie.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#020617] via-[#020617]/40 to-transparent"></div>

            <div className="absolute bottom-0 left-0 p-8 w-full">
              <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
                {movie.title}
              </h1>

              <div className="flex flex-wrap items-center gap-4 mb-6">
                <button
                  onClick={() => setIsPlaying(true)}
                  className="bg-amber-500 text-black px-8 py-3 rounded font-bold hover:bg-amber-600 hover:text-white transition flex items-center gap-2"
                >
                  <Play size={20} fill="currentColor" /> Play Movie
                </button>
                <button className="border border-gray-400 p-3 rounded-full hover:border-white transition bg-black/20 backdrop-blur-sm">
                  <Plus size={20} />
                </button>
                <button className="border border-gray-400 p-3 rounded-full hover:border-white transition bg-black/20 backdrop-blur-sm">
                  <ThumbsUp size={20} />
                </button>
              </div>

              <div className="flex gap-4 text-sm md:text-base font-semibold text-gray-300">
                <span className="text-green-400">
                  {movie.matchScore}% Match
                </span>
                <span>{movie.year}</span>
                <span className="border border-gray-500 px-2 rounded text-xs py-0.5 flex items-center">
                  {movie.rating}
                </span>
                <span>{movie.duration}</span>
              </div>
            </div>
          </div>

          {/* Details */}
          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-12">
            {/* Left: Description */}
            <div className="md:col-span-2 space-y-8">
              <p className="text-gray-300 text-lg md:text-xl leading-relaxed">
                {movie.description}
              </p>
            </div>

            {/* Right: Cast & Genres - Sticky Sidebar */}
            <div className="space-y-8 md:pl-8 md:border-l border-slate-800">
              <div className="sticky top-24 space-y-8">
                <div>
                  <h4 className="text-gray-500 text-sm uppercase tracking-wider font-bold mb-3">
                    Cast
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {movie.cast.map((c: string) => (
                      <span
                        key={c}
                        className="text-gray-200 text-sm hover:text-amber-400 cursor-pointer transition bg-slate-800/50 hover:bg-slate-800 border border-slate-700 rounded-full px-3 py-1"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="text-gray-500 text-sm uppercase tracking-wider font-bold mb-3">
                    Genres
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {movie.tags.map((t: string) => (
                      <span
                        key={t}
                        className="text-gray-200 text-sm hover:text-amber-400 cursor-pointer transition bg-slate-800/50 hover:bg-slate-800 border border-slate-700 rounded-full px-3 py-1"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <VideoPlayer
          title={movie.title}
          videoUrl={movie.videoUrl}
          onClose={() => setIsPlaying(false)}
        />
      )}

      <AISearch
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        catalog={catalog}
        onSeriesClick={(s: Series) => {
          setIsSearchOpen(false);
          // Assuming search only returns Series for now, but could be dynamic
          navigate(`/series/${s.id}`);
        }}
      />
    </div>
  );
}
