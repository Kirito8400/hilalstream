import { useState } from "react";
import { json } from "@remix-run/node";
import type { LoaderFunctionArgs, MetaFunction } from "@remix-run/node";
import {
  useLoaderData,
  useNavigate,
  useLocation,
  useFetcher,
} from "@remix-run/react";
import { getCatalog, getMovieById } from "~/data/catalog.server";
import { getUserId } from "~/utils/auth.server";
import { prisma } from "~/db.server";
import VideoPlayer from "~/components/VideoPlayer";
import Navbar from "~/components/Navbar";
import Sidebar from "~/components/Sidebar";
import BottomNavigation from "~/components/BottomNavigation";
import SearchModal from "~/components/SearchModal";
import { Plus, ThumbsUp, Play, Check } from "lucide-react";
import { Series } from "~/types";
import { motion, AnimatePresence } from "framer-motion";

export const meta: MetaFunction<typeof loader> = ({ data }) => [
  {
    title: data ? `${data.movie.title} — HilalStream` : "Movie — HilalStream",
  },
  { name: "description", content: data?.movie.description ?? "" },
];

export async function loader({ request, params }: LoaderFunctionArgs) {
  const id = params.id;
  if (!id) throw new Response("Not Found", { status: 404 });

  const movie = await getMovieById(id);
  if (!movie) throw new Response("Movie not found", { status: 404 });

  const userIdStr = await getUserId(request);
  let isLiked = false;
  let isWatchlisted = false;

  if (userIdStr) {
    const userId = parseInt(userIdStr, 10);
    const mId = parseInt(movie.id.toString(), 10);
    const [like, watchlist] = await Promise.all([
      prisma.like.findFirst({ where: { userId, movieId: mId } }),
      prisma.watchlistItem.findFirst({ where: { userId, movieId: mId } }),
    ]);
    isLiked = !!like;
    isWatchlisted = !!watchlist;
  }

  const catalog = await getCatalog(); // For global search

  return json({
    movie,
    catalog,
    isLiked,
    isWatchlisted,
    isAuthenticated: !!userIdStr,
  });
}

export default function MoviePage() {
  const { movie, catalog, isLiked, isWatchlisted, isAuthenticated } =
    useLoaderData<typeof loader>();
  const navigate = useNavigate();
  const location = useLocation();
  const fetcher = useFetcher();
  const [isPlaying, setIsPlaying] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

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
      { actionType, contentType: "movie", contentId: movie.id },
      { method: "post", action: "/api/interact" },
    );
  };

  const handlePlay = () => {
    if (isAuthenticated) {
      fetcher.submit(
        { actionType: "history", contentType: "movie", contentId: movie.id },
        { method: "post", action: "/api/interact" },
      );
    }
    setIsPlaying(true);
  };

  return (
    <div className="min-h-screen bg-[#020617] text-white selection:bg-[#E5A93D] selection:text-black font-sans flex overflow-hidden">
      <Sidebar />
      <BottomNavigation onSearchClick={() => setIsSearchOpen(true)} />

      <div className="flex-1 md:ml-24 relative w-full h-screen overflow-y-auto no-scrollbar scroll-smooth">
        <Navbar onSearchClick={() => setIsSearchOpen(true)} />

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
              <div className="relative w-full h-[70vh] md:h-[85vh] lg:h-screen w-full mx-auto overflow-hidden">
                <motion.img
                  initial={{ scale: 1.05 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 1.5, ease: "easeOut" }}
                  src={movie.heroImage || movie.poster}
                  alt={movie.title}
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
                      {movie.title}
                    </h1>

                    <div className="flex flex-wrap items-center gap-4 text-[11px] uppercase tracking-[0.15em] font-medium text-neutral-300">
                      <span className="text-[#E5A93D]">
                        {movie.matchScore}% Match
                      </span>
                      <span>{movie.year}</span>
                      <span className="border border-white/20 px-2 py-0.5 text-white">
                        {movie.rating}
                      </span>
                      <span>{movie.duration}</span>
                    </div>

                    <p className="text-neutral-300 text-sm md:text-lg lg:text-xl font-light leading-relaxed max-w-2xl drop-shadow-md">
                      {movie.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-6 pt-6">
                      <button
                        onClick={handlePlay}
                        className="bg-[#E5A93D] hover:bg-[#d69c36] text-black px-10 py-4 rounded-full transition-all duration-300 shadow-[0_0_20px_rgba(229,169,61,0.2)] hover:shadow-[0_0_30px_rgba(229,169,61,0.4)] active:scale-[0.98] outline-none flex items-center justify-center font-bold text-[13px] tracking-wide"
                      >
                        <div className="relative flex items-center justify-center gap-3">
                          <Play
                            size={18}
                            fill="currentColor"
                            className="relative z-10 transition-colors duration-500"
                          />
                          <span className="font-bold text-[13px] uppercase tracking-[0.2em] relative z-10 transition-colors duration-500">
                            Play Movie
                          </span>
                        </div>
                      </button>

                      <button
                        onClick={() => handleAction("watchlist")}
                        className="w-14 h-14 rounded-2xl border border-white/20 text-white flex items-center justify-center hover:bg-white/10 hover:border-white/40 transition-all duration-300 active:scale-[0.98] outline-none group"
                      >
                        {optimisticWatchlist ? (
                          <Check size={20} className="text-[#E5A93D]" />
                        ) : (
                          <Plus
                            size={20}
                            className="text-neutral-400 group-hover:text-white transition-colors duration-500"
                          />
                        )}
                      </button>

                      <button
                        onClick={() => handleAction("like")}
                        className="w-14 h-14 rounded-2xl border border-white/20 text-white flex items-center justify-center hover:bg-white/10 hover:border-white/40 transition-all duration-300 active:scale-[0.98] outline-none group"
                      >
                        <ThumbsUp
                          size={20}
                          fill={optimisticLike ? "currentColor" : "none"}
                          className={
                            optimisticLike
                              ? "text-[#E5A93D]"
                              : "text-neutral-400 group-hover:text-white transition-colors duration-500"
                          }
                        />
                      </button>
                    </div>
                  </motion.div>
                </div>
              </div>

              {/* Details Section */}
              <div className="max-w-7xl mx-auto px-6 md:px-16 py-20">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-16">
                  {/* Left: Additional Info / Future Content */}
                  <div className="md:col-span-8 space-y-12">
                    {/* We could expand the description here, or add a 'More Like This' row */}
                    <div>
                      <h4 className="font-serif font-light text-2xl tracking-tight text-white mb-6">
                        Synopsis
                      </h4>
                      <p className="text-neutral-400 font-light leading-relaxed text-lg">
                        {movie.description}
                      </p>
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
                          {movie.cast.map((c: string) => (
                            <span
                              key={c}
                              className="text-white text-sm font-light hover:text-[#E5A93D] transition-colors cursor-pointer"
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
                          {movie.tags.map((t: string) => (
                            <span
                              key={t}
                              className="text-[10px] uppercase tracking-[0.1em] text-neutral-400 border border-white/10 px-3 py-1.5 hover:border-white/30 hover:text-white transition-colors cursor-pointer"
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
                title={movie.title}
                videoUrl={movie.videoUrl}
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
    </div>
  );
}
