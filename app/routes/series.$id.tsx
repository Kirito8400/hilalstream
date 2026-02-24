import { useState } from "react";
import { json } from "@remix-run/node";
import type { LoaderFunctionArgs, MetaFunction } from "@remix-run/node";
import {
  useLoaderData,
  useNavigate,
  useLocation,
  useFetcher,
} from "@remix-run/react";
import {
  getCatalog,
  getSeriesById,
  getSeriesTrivia,
} from "~/data/catalog.server";
import { getUserId } from "~/utils/auth.server";
import { prisma } from "~/db.server";
import VideoPlayer from "~/components/VideoPlayer";
import Navbar from "~/components/Navbar";
import BottomNavigation from "~/components/BottomNavigation";
import SearchModal from "~/components/SearchModal";
import { Series, Episode } from "~/types";
import { Plus, ThumbsUp, Sparkles, Play, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export const meta: MetaFunction<typeof loader> = ({ data }) => [
  {
    title: data ? `${data.series.title} — HilalStream` : "Series — HilalStream",
  },
  { name: "description", content: data?.series.description ?? "" },
];

export async function loader({ request, params }: LoaderFunctionArgs) {
  const id = params.id;
  if (!id) throw new Response("Not Found", { status: 404 });

  const series = await getSeriesById(id);
  if (!series) throw new Response("Series not found", { status: 404 });

  const userIdStr = await getUserId(request);
  let isLiked = false;
  let isWatchlisted = false;

  if (userIdStr) {
    const userId = parseInt(userIdStr, 10);
    const sId = parseInt(series.id.toString(), 10);
    const [like, watchlist] = await Promise.all([
      prisma.like.findFirst({ where: { userId, seriesId: sId } }),
      prisma.watchlistItem.findFirst({
        where: { userId, seriesId: sId },
      }),
    ]);
    isLiked = !!like;
    isWatchlisted = !!watchlist;
  }

  const trivia = getSeriesTrivia(series);
  const catalog = await getCatalog();

  return json({
    series,
    trivia,
    catalog,
    isLiked,
    isWatchlisted,
    isAuthenticated: !!userIdStr,
  });
}

export default function SeriesPage() {
  const { series, trivia, catalog, isLiked, isWatchlisted, isAuthenticated } =
    useLoaderData<typeof loader>();
  const navigate = useNavigate();
  const location = useLocation();
  const fetcher = useFetcher();
  const [playingEpisode, setPlayingEpisode] = useState<Episode | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [selectedSeason, setSelectedSeason] = useState(1);

  // Optimistic UI checks
  const isInteractingLike = fetcher.formData?.get("actionType") === "like";
  const optimisticLike = isInteractingLike ? !isLiked : isLiked;

  const isInteractingWatchlist =
    fetcher.formData?.get("actionType") === "watchlist";
  const optimisticWatchlist = isInteractingWatchlist
    ? !isWatchlisted
    : isWatchlisted;

  const handleAction = (actionType: string) => {
    if (!isAuthenticated) {
      navigate(`/login?redirectTo=${encodeURIComponent(location.pathname)}`);
      return;
    }
    fetcher.submit(
      { actionType, contentType: "series", contentId: series.id },
      { method: "post", action: "/api/interact" },
    );
  };

  const handlePlay = (episode: Episode) => {
    if (isAuthenticated) {
      fetcher.submit(
        {
          actionType: "history",
          contentType: "episode",
          contentId: episode.id,
        },
        { method: "post", action: "/api/interact" },
      );
    }
    setPlayingEpisode(episode);
    setIsPlaying(true);
  };

  const currentSeason =
    series.seasons.find((s) => s.number === selectedSeason) ||
    series.seasons[0];

  return (
    <div className="min-h-screen bg-black text-white selection:bg-[#D4AF37] selection:text-black font-sans">
      <Navbar onSearchClick={() => setIsSearchOpen(true)} />
      <BottomNavigation onSearchClick={() => setIsSearchOpen(true)} />

      <AnimatePresence mode="wait">
        {!isPlaying ? (
          <motion.div
            key="details"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
            className="relative"
          >
            {/* Massive Cinematic Hero */}
            <div className="relative w-full h-[70vh] md:h-[85vh] lg:h-screen mx-auto overflow-hidden">
              <motion.img
                initial={{ scale: 1.05 }}
                animate={{ scale: 1 }}
                transition={{ duration: 1.5, ease: "easeOut" }}
                src={series.heroImage}
                alt={series.title}
                className="w-full h-full object-cover object-top"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent"></div>
              <div className="absolute inset-0 bg-gradient-to-r from-black via-black/40 to-transparent"></div>

              {/* Content Overlay */}
              <div className="absolute inset-0 flex items-end px-6 md:px-16 pb-24 lg:pb-32">
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.8,
                    delay: 0.2,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="max-w-4xl space-y-6"
                >
                  <h1 className="text-5xl md:text-7xl lg:text-8xl font-serif font-light text-white tracking-tight leading-[1.1] drop-shadow-2xl">
                    {series.title}
                  </h1>

                  <div className="flex flex-wrap items-center gap-4 text-[11px] uppercase tracking-[0.15em] font-medium text-neutral-300">
                    <span className="text-[#D4AF37]">
                      {series.matchScore}% Match
                    </span>
                    <span>{series.year}</span>
                    <span className="border border-white/20 px-2 py-0.5 text-white">
                      {series.rating}
                    </span>
                    <span>{series.seasons.length} Seasons</span>
                  </div>

                  <p className="text-neutral-300 text-sm md:text-lg lg:text-xl font-light leading-relaxed max-w-2xl drop-shadow-md">
                    {series.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-6 pt-6">
                    <button
                      onClick={() =>
                        currentSeason?.episodes?.[0] &&
                        handlePlay(currentSeason.episodes[0])
                      }
                      className="relative group overflow-hidden bg-white text-black px-10 py-4 transition-all duration-500 hover:shadow-[0_0_30px_rgba(255,255,255,0.15)] outline-none"
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-[#BF953F] via-[#FCF6BA] to-[#B38728] opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                      <div className="relative flex items-center justify-center gap-3">
                        <Play
                          size={18}
                          fill="currentColor"
                          className="relative z-10 transition-colors duration-500"
                        />
                        <span className="font-bold text-[11px] uppercase tracking-[0.2em] relative z-10 transition-colors duration-500">
                          Play Episode 1
                        </span>
                      </div>
                    </button>

                    <button
                      onClick={() => handleAction("watchlist")}
                      className="relative group overflow-hidden bg-transparent border border-white/20 text-white w-14 h-14 flex items-center justify-center transition-all duration-500 hover:border-white outline-none"
                    >
                      {optimisticWatchlist ? (
                        <Check size={20} className="text-[#D4AF37]" />
                      ) : (
                        <Plus
                          size={20}
                          className="text-neutral-400 group-hover:text-white transition-colors duration-500"
                        />
                      )}
                    </button>

                    <button
                      onClick={() => handleAction("like")}
                      className="relative group overflow-hidden bg-transparent border border-white/20 text-white w-14 h-14 flex items-center justify-center transition-all duration-500 hover:border-white outline-none"
                    >
                      <ThumbsUp
                        size={20}
                        fill={optimisticLike ? "currentColor" : "none"}
                        className={
                          optimisticLike
                            ? "text-[#D4AF37]"
                            : "text-neutral-400 group-hover:text-white transition-colors duration-500"
                        }
                      />
                    </button>
                  </div>
                </motion.div>
              </div>
            </div>

            {/* Details Section */}
            <div className="max-w-7xl mx-auto px-6 md:px-16 py-20 pb-32">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-16">
                {/* Left: Description & Episodes */}
                <div className="md:col-span-8 space-y-16">
                  {/* Trivia Badge (Minimalist variant) */}
                  {trivia && (
                    <div className="border border-[#D4AF37]/20 bg-[#D4AF37]/5 p-6 md:p-8 flex gap-5 items-start relative overflow-hidden group">
                      <div className="absolute inset-0 bg-gradient-to-r from-[#BF953F]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                      <Sparkles
                        className="text-[#D4AF37] flex-shrink-0 mt-0.5 relative z-10"
                        size={20}
                        strokeWidth={1.5}
                      />
                      <div className="relative z-10">
                        <h4 className="text-[#D4AF37] font-serif font-light text-lg tracking-tight mb-2">
                          Director's Cut
                        </h4>
                        <p className="text-neutral-400 font-light text-sm leading-relaxed max-w-xl">
                          {trivia}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Episodes List */}
                  <div>
                    <div className="flex justify-between items-center mb-10 pb-4 border-b border-white/10">
                      <h3 className="font-serif font-light text-3xl md:text-4xl text-white tracking-tight">
                        Episodes
                      </h3>
                      <div className="relative">
                        <select
                          className="bg-transparent text-white border-none py-2 text-sm tracking-widest uppercase focus:outline-none focus:ring-0 appearance-none pr-8 cursor-pointer font-medium hover:text-[#D4AF37] transition-colors"
                          value={selectedSeason}
                          onChange={(e) =>
                            setSelectedSeason(Number(e.target.value))
                          }
                        >
                          {series.seasons.map((s) => (
                            <option
                              key={s.id}
                              value={s.number}
                              className="bg-black text-white"
                            >
                              Season {s.number}
                            </option>
                          ))}
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center text-[#D4AF37]">
                          <svg
                            className="fill-current h-4 w-4"
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 20 20"
                          >
                            <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                          </svg>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      {currentSeason?.episodes.map((ep, idx) => (
                        <div
                          key={ep.id}
                          className="group flex flex-col md:flex-row gap-6 p-4 md:p-6 hover:bg-white/5 transition-all duration-500 cursor-pointer border border-transparent hover:border-white/10"
                          onClick={() => handlePlay(ep)}
                        >
                          <div className="flex gap-4 md:gap-6 items-center flex-1">
                            <div className="text-xl md:text-3xl text-neutral-800 font-serif font-light w-8 md:w-12 flex-shrink-0 flex items-center justify-center group-hover:text-white transition-colors duration-500">
                              {String(idx + 1).padStart(2, "0")}
                            </div>
                            <div className="relative w-32 md:w-48 aspect-video flex-shrink-0 bg-neutral-900 border border-white/5 group-hover:border-[#D4AF37]/50 transition-colors duration-500 overflow-hidden">
                              <img
                                src={ep.thumbnail}
                                alt={ep.title}
                                className="w-full h-full object-cover group-hover:scale-110 transition duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] brightness-75 group-hover:brightness-100"
                              />
                              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                                <div className="w-10 h-10 border border-white/30 rounded-full flex items-center justify-center backdrop-blur-sm bg-black/40 text-white">
                                  <Play
                                    size={16}
                                    fill="currentColor"
                                    className="ml-1"
                                  />
                                </div>
                              </div>
                            </div>
                            <div className="flex-1 min-w-0 flex flex-col justify-center">
                              <h4 className="text-white font-medium text-lg leading-tight truncate mb-1">
                                {ep.title}
                              </h4>
                              <span className="text-[10px] text-[#D4AF37] uppercase tracking-[0.2em]">
                                {ep.duration}
                              </span>
                              <p className="text-neutral-500 text-xs md:text-sm mt-3 line-clamp-2 md:line-clamp-3 font-light leading-relaxed hidden md:block">
                                {ep.description}
                              </p>
                            </div>
                          </div>
                          <p className="text-neutral-500 text-xs mt-3 line-clamp-3 font-light leading-relaxed md:hidden">
                            {ep.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right: Cast & Genres - Sticky Sidebar */}
                <div className="md:col-span-4 space-y-12 border-t md:border-t-0 md:border-l border-white/10 pt-12 md:pt-0 md:pl-12">
                  <div className="sticky top-32 space-y-12">
                    <div>
                      <h4 className="text-[10px] uppercase tracking-[0.2em] font-medium text-neutral-500 mb-6">
                        Starring
                      </h4>
                      <div className="flex flex-col gap-3">
                        {series.cast.map((c) => (
                          <span
                            key={c}
                            className="text-white text-sm font-light hover:text-[#D4AF37] transition-colors cursor-pointer"
                          >
                            {c}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="text-[10px] uppercase tracking-[0.2em] font-medium text-neutral-500 mb-6">
                        Genres
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {series.tags.map((t) => (
                          <span
                            key={t}
                            className="text-[10px] uppercase tracking-[0.1em] text-neutral-400 border border-white/10 px-3 py-1.5 hover:border-white/30 hover:text-white transition-colors cursor-pointer"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="text-[10px] uppercase tracking-[0.2em] font-medium text-neutral-500 mb-6">
                        Tone
                      </h4>
                      <div className="flex flex-col gap-2">
                        <span className="text-white text-sm font-light">
                          Exciting
                        </span>
                        <span className="text-white text-sm font-light">
                          Historical
                        </span>
                        <span className="text-white text-sm font-light">
                          Epic
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="player"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black"
          >
            <VideoPlayer
              title={
                playingEpisode
                  ? `${series.title} - ${playingEpisode.title}`
                  : series.title
              }
              videoUrl={playingEpisode?.videoUrl}
              onClose={() => setIsPlaying(false)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onResultClick={(hit) => {
          setIsSearchOpen(false);
          if (hit.type === "series") navigate(`/series/${hit.id}`);
          else navigate(`/movies/${hit.id}`);
        }}
      />
    </div>
  );
}
