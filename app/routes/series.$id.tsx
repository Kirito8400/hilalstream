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
import SearchModal from "~/components/SearchModal";
import { Series, Episode } from "~/types";
import { Plus, ThumbsUp, Sparkles, Play, Check } from "lucide-react";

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
    <div className="min-h-screen bg-[#020617] text-white">
      <Navbar onSearchClick={() => setIsSearchOpen(true)} />

      {!isPlaying ? (
        <div className="pt-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 animate-in fade-in zoom-in-95 duration-500 pb-24">
          {/* Hero Section of Page */}
          <div className="relative w-full h-[50vh] md:h-[60vh] rounded-2xl overflow-hidden shadow-2xl mt-6 flex-shrink-0">
            <img
              src={series.heroImage}
              alt={series.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#020617] via-[#020617]/40 to-transparent"></div>

            <div className="absolute bottom-0 left-0 p-8 w-full">
              <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
                {series.title}
              </h1>

              <div className="flex flex-wrap items-center gap-4 mb-6">
                <button
                  onClick={() =>
                    currentSeason?.episodes?.[0] &&
                    handlePlay(currentSeason.episodes[0])
                  }
                  className="bg-amber-500 text-black px-8 py-3 rounded font-bold hover:bg-amber-600 hover:text-white transition flex items-center gap-2"
                >
                  <Play size={20} fill="currentColor" /> Play First Episode
                </button>
                <button
                  onClick={() => handleAction("watchlist")}
                  className={`border p-3 rounded-full transition backdrop-blur-sm ${
                    optimisticWatchlist
                      ? "border-amber-500 bg-amber-500 text-black"
                      : "border-gray-400 hover:border-white bg-black/20 text-white"
                  }`}
                >
                  {optimisticWatchlist ? (
                    <Check size={20} />
                  ) : (
                    <Plus size={20} />
                  )}
                </button>
                <button
                  onClick={() => handleAction("like")}
                  className={`border p-3 rounded-full transition backdrop-blur-sm ${
                    optimisticLike
                      ? "border-amber-500 bg-amber-500 text-black"
                      : "border-gray-400 hover:border-white bg-black/20 text-white"
                  }`}
                >
                  <ThumbsUp
                    size={20}
                    fill={optimisticLike ? "currentColor" : "none"}
                  />
                </button>
              </div>

              <div className="flex gap-4 text-sm md:text-base font-semibold text-gray-300">
                <span className="text-green-400">
                  {series.matchScore}% Match
                </span>
                <span>{series.year}</span>
                <span className="border border-gray-500 px-2 rounded text-xs py-0.5 flex items-center">
                  {series.rating}
                </span>
                <span>{series.seasons.length} Seasons</span>
              </div>
            </div>
          </div>

          {/* Details & Episodes */}
          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-12">
            {/* Left: Description & Episodes */}
            <div className="md:col-span-2 space-y-8">
              <p className="text-gray-300 text-lg md:text-xl leading-relaxed">
                {series.description}
              </p>

              {/* Trivia Badge */}
              {trivia && (
                <div className="bg-gradient-to-r from-amber-900/40 to-transparent border border-amber-900/50 p-5 rounded-xl flex gap-4 items-start shadow-inner">
                  <Sparkles
                    className="text-amber-400 flex-shrink-0 mt-1"
                    size={24}
                  />
                  <div>
                    <h4 className="text-amber-400 font-bold text-base mb-1">
                      Hilal Trivia
                    </h4>
                    <p className="text-amber-100/90 text-sm md:text-base italic leading-relaxed">
                      {trivia}
                    </p>
                  </div>
                </div>
              )}

              {/* Episodes */}
              <div className="mt-12">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-2xl font-bold text-white">Episodes</h3>
                  <div className="relative">
                    <select
                      className="bg-slate-900 text-white border border-slate-700 rounded-lg px-4 py-2 text-sm md:text-base font-medium focus:outline-none focus:border-amber-500 appearance-none pr-10 hover:border-slate-500 transition cursor-pointer"
                      value={selectedSeason}
                      onChange={(e) =>
                        setSelectedSeason(Number(e.target.value))
                      }
                    >
                      {series.seasons.map((s) => (
                        <option key={s.id} value={s.number}>
                          Season {s.number}
                        </option>
                      ))}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-400">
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
                      className="group flex gap-4 md:gap-6 p-4 md:p-5 rounded-2xl hover:bg-slate-800/80 transition-all duration-300 cursor-pointer border border-transparent hover:border-slate-700 shadow-sm hover:shadow-md"
                      onClick={() => handlePlay(ep)}
                    >
                      <div className="text-2xl text-slate-600 font-bold w-8 flex-shrink-0 flex items-center justify-center">
                        {idx + 1}
                      </div>
                      <div className="relative w-40 md:w-56 aspect-video flex-shrink-0 rounded-xl overflow-hidden bg-slate-800">
                        <img
                          src={ep.thumbnail}
                          alt={ep.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                        />
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                          <div className="bg-amber-500 rounded-full p-3 transform scale-90 group-hover:scale-100 transition duration-300 shadow-lg mb-1 ml-1 text-black">
                            <Play size={20} fill="currentColor" />
                          </div>
                        </div>
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col justify-center py-1">
                        <div className="flex justify-between items-start md:items-baseline mb-2 flex-col md:flex-row gap-1">
                          <h4 className="text-white font-bold text-lg leading-tight truncate w-full pr-4 text-wrap md:text-nowrap">
                            {ep.title}
                          </h4>
                          <span className="text-sm text-gray-400 flex-shrink-0 font-medium bg-slate-900 border border-slate-700 rounded-md px-2 py-0.5">
                            {ep.duration}
                          </span>
                        </div>
                        <p className="text-gray-400 text-sm md:text-base leading-relaxed line-clamp-2 md:line-clamp-3">
                          {ep.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Cast & Genres - Sticky Sidebar */}
            <div className="space-y-8 md:pl-8 md:border-l border-slate-800">
              <div className="sticky top-24 space-y-8">
                <div>
                  <h4 className="text-gray-500 text-sm uppercase tracking-wider font-bold mb-3">
                    Cast
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {series.cast.map((c) => (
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
                    {series.tags.map((t) => (
                      <span
                        key={t}
                        className="text-gray-200 text-sm hover:text-amber-400 cursor-pointer transition bg-slate-800/50 hover:bg-slate-800 border border-slate-700 rounded-full px-3 py-1"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="text-gray-500 text-sm uppercase tracking-wider font-bold mb-3">
                    This Show is...
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    <span className="text-gray-200 text-sm bg-slate-800/50 border border-slate-700 rounded-full px-3 py-1">
                      Exciting
                    </span>
                    <span className="text-gray-200 text-sm bg-slate-800/50 border border-slate-700 rounded-full px-3 py-1">
                      Historical
                    </span>
                    <span className="text-gray-200 text-sm bg-slate-800/50 border border-slate-700 rounded-full px-3 py-1">
                      Epic
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <VideoPlayer
          title={
            playingEpisode
              ? `${series.title} - ${playingEpisode.title}`
              : series.title
          }
          videoUrl={playingEpisode?.videoUrl}
          onClose={() => setIsPlaying(false)}
        />
      )}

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
