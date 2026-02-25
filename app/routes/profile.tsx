import {
  json,
  type LoaderFunctionArgs,
  type MetaFunction,
} from "@remix-run/node";
import { useLoaderData, Link } from "@remix-run/react";
import { requireUserId } from "~/utils/auth.server";
import { prisma } from "~/db.server";
import Navbar from "~/components/Navbar";
import Sidebar from "~/components/Sidebar";
import BottomNavigation from "~/components/BottomNavigation";
import { useState } from "react";
import SearchModal from "~/components/SearchModal";
import { LogOut, Play, Heart, Bookmark } from "lucide-react";
import { motion } from "framer-motion";

export const meta: MetaFunction = () => {
  return [{ title: "My Profile - HilalStream" }];
};

export async function loader({ request }: LoaderFunctionArgs) {
  const userIdStr = await requireUserId(request);
  const userId = parseInt(userIdStr, 10);

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      likes: {
        include: { movie: true, series: true },
        orderBy: { createdAt: "desc" },
      },
      watchlist: {
        include: { movie: true, series: true },
        orderBy: { createdAt: "desc" },
      },
      history: {
        include: {
          movie: true,
          episode: { include: { season: { include: { series: true } } } },
        },
        orderBy: { createdAt: "desc" },
        take: 12,
      },
    },
  });

  if (!user) throw new Response("User not found", { status: 404 });

  return json({ user });
}

export default function Profile() {
  const { user } = useLoaderData<typeof loader>();
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#020617] text-white selection:bg-[#E5A93D] selection:text-black font-sans flex overflow-hidden">
      <Sidebar />
      <BottomNavigation onSearchClick={() => setIsSearchOpen(true)} />

      <div className="flex-1 md:ml-24 relative w-full h-screen overflow-y-auto no-scrollbar scroll-smooth">
        <Navbar onSearchClick={() => setIsSearchOpen(true)} />

        <main className="pt-24 md:pt-32 pb-32 max-w-7xl mx-auto px-5 md:px-12 lg:px-24">
          {/* Profile Header */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col lg:flex-row items-start lg:items-end justify-between gap-10 mb-20 border-b border-white/10 pb-16"
          >
            <div className="flex flex-col sm:flex-row items-center sm:items-end gap-6 md:gap-8 text-center sm:text-left w-full sm:w-auto">
              <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full border border-[#E5A93D]/30 flex items-center justify-center bg-[#020617] overflow-hidden relative group shrink-0 mx-auto sm:mx-0 shadow-[0_0_30px_rgba(229,169,61,0.1)]">
                <div className="absolute inset-0 bg-gradient-to-tr from-[#E5A93D]/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                <span className="text-4xl md:text-5xl font-serif text-[#E5A93D] font-light z-10">
                  {user.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <div>
                <p className="text-[#E5A93D] text-[10px] md:text-sm uppercase tracking-[0.2em] mb-2 md:mb-3 font-bold mt-4 sm:mt-0">
                  Elite Member
                </p>
                <h1 className="text-4xl md:text-5xl lg:text-7xl font-serif font-light text-white tracking-tight mb-2">
                  {user.name}
                </h1>
                <p className="text-neutral-500 font-light text-sm md:text-lg tracking-wide">
                  {user.email}
                </p>
              </div>
            </div>

            <form
              action="/logout"
              method="post"
              className="w-full lg:w-auto mt-6 lg:mt-0 flex justify-center lg:justify-end"
            >
              <button
                type="submit"
                className="group relative flex items-center justify-center gap-3 px-8 py-3.5 md:py-4 w-full md:w-auto bg-transparent border border-white/20 hover:border-[#E5A93D] rounded-full active:scale-95 transition-all duration-300 overflow-hidden"
              >
                <div className="absolute inset-0 bg-[#E5A93D] translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-[cubic-bezier(0.19,1,0.22,1)]" />
                <LogOut
                  size={18}
                  className="relative z-10 text-white group-hover:text-black transition-colors duration-500"
                />
                <span className="relative z-10 font-bold text-xs uppercase tracking-[0.2em] text-white group-hover:text-black transition-colors duration-500">
                  Sign Out
                </span>
              </button>
            </form>
          </motion.div>

          {/* Watchlist Section */}
          <motion.section
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="mb-24"
          >
            <div className="flex items-center gap-4 mb-10">
              <h2 className="text-3xl md:text-4xl font-serif font-light text-white">
                My Watchlist
              </h2>
              <span className="text-neutral-600 font-light text-sm">
                ({user.watchlist.length})
              </span>
            </div>

            {user.watchlist.length === 0 ? (
              <div className="text-neutral-500 border border-white/10 py-20 px-8 text-center font-light flex flex-col items-center justify-center gap-4 bg-white/[0.01]">
                <Bookmark className="w-8 h-8 opacity-40 mb-2" />
                <p className="text-lg tracking-wide">
                  Your cinematic queue is empty.
                </p>
                <Link
                  to="/"
                  className="text-[#E5A93D] text-sm uppercase tracking-widest font-bold mt-2 hover:text-white transition-colors"
                >
                  Discover Masterpieces
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
                {user.watchlist.map((item) => {
                  const target = item.movie || item.series;
                  const isMovie = !!item.movie;
                  const link = isMovie
                    ? `/movies/${target?.id}`
                    : `/series/${target?.id}`;
                  if (!target) return null;

                  return (
                    <Link
                      key={item.id}
                      to={link}
                      className="group relative overflow-hidden block aspect-[11/15] bg-neutral-900 rounded-2xl border border-transparent hover:border-[#E5A93D] hover:shadow-[0_0_20px_rgba(229,169,61,0.3)] transition-all duration-500 z-0 hover:z-10"
                    >
                      <img
                        src={target.posterUrl || target.thumbnailUrl}
                        alt={target.title}
                        className="w-full h-full object-cover transform group-hover:scale-105 transition duration-700 ease-[cubic-bezier(0.25,1,0.5,1)] opacity-90 group-hover:opacity-100"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex flex-col justify-end p-5">
                        <span className="text-[#E5A93D] text-[10px] uppercase tracking-[0.2em] font-bold mb-2">
                          {isMovie ? "Movie" : "Series"}
                        </span>
                        <h3 className="text-white font-medium text-base md:text-lg tracking-wide transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500 line-clamp-2">
                          {target.title}
                        </h3>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </motion.section>

          {/* Liked Content Section */}
          <motion.section
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="mb-24"
          >
            <div className="flex items-center gap-4 mb-10">
              <h2 className="text-3xl md:text-4xl font-serif font-light text-white">
                Appreciated
              </h2>
              <span className="text-neutral-600 font-light text-sm">
                ({user.likes.length})
              </span>
            </div>

            {user.likes.length === 0 ? (
              <div className="text-neutral-500 border border-white/10 py-20 px-8 text-center font-light flex flex-col items-center justify-center gap-4 bg-white/[0.01]">
                <Heart className="w-8 h-8 opacity-40 mb-2" />
                <p className="text-lg tracking-wide">
                  You haven't appreciated any content yet.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
                {user.likes.map((item) => {
                  const target = item.movie || item.series;
                  const isMovie = !!item.movie;
                  const link = isMovie
                    ? `/movies/${target?.id}`
                    : `/series/${target?.id}`;
                  if (!target) return null;

                  return (
                    <Link
                      key={item.id}
                      to={link}
                      className="group relative overflow-hidden block aspect-[11/15] bg-neutral-900 rounded-2xl border border-transparent hover:border-[#E5A93D] hover:shadow-[0_0_20px_rgba(229,169,61,0.3)] transition-all duration-500 z-0 hover:z-10"
                    >
                      <img
                        src={target.posterUrl || target.thumbnailUrl}
                        alt={target.title}
                        className="w-full h-full object-cover transform group-hover:scale-105 transition duration-700 ease-[cubic-bezier(0.25,1,0.5,1)] opacity-90 group-hover:opacity-100"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex flex-col justify-end p-5">
                        <span className="text-[#E5A93D] text-[10px] uppercase tracking-[0.2em] font-bold mb-2">
                          {isMovie ? "Movie" : "Series"}
                        </span>
                        <h3 className="text-white font-medium text-base md:text-lg tracking-wide transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500 line-clamp-2">
                          {target.title}
                        </h3>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </motion.section>

          {/* Recently Watched History */}
          <motion.section
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex items-center gap-4 mb-10">
              <h2 className="text-3xl md:text-4xl font-serif font-light text-white">
                Recent History
              </h2>
            </div>

            {user.history.length === 0 ? (
              <div className="text-neutral-500 border border-white/10 py-16 px-8 text-center font-light flex flex-col items-center justify-center gap-4 bg-white/[0.01]">
                <Play className="w-8 h-8 opacity-40 mb-2" />
                <p className="text-lg tracking-wide">
                  Your viewing history is empty.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {user.history.map((item) => {
                  const isMovie = !!item.movie;
                  const title = isMovie
                    ? item.movie?.title
                    : item.episode?.title;
                  const subtitle = isMovie
                    ? "Movie"
                    : `${item.episode?.season.series.title} - S${item.episode?.season.number} E${item.episode?.order}`;
                  const thumbnail = isMovie
                    ? item.movie?.heroImageUrl || item.movie?.thumbnailUrl
                    : item.episode?.thumbnailUrl;
                  const link = isMovie
                    ? `/movies/${item.movie?.id}`
                    : `/series/${item.episode?.season.series.id}`;

                  if (!title) return null;

                  return (
                    <Link
                      key={item.id}
                      to={link}
                      className="flex flex-col sm:flex-row gap-4 sm:gap-6 p-4 md:p-5 border border-transparent rounded-2xl bg-white/[0.02] hover:bg-white/[0.05] hover:border-[#E5A93D] hover:shadow-[0_0_15px_rgba(229,169,61,0.1)] active:scale-[0.98] transition-all duration-500 group"
                    >
                      <div className="w-full sm:w-48 aspect-video bg-neutral-900 overflow-hidden relative shrink-0 rounded-xl">
                        <img
                          src={thumbnail}
                          alt={title}
                          className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700 ease-[cubic-bezier(0.25,1,0.5,1)]"
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                          <div className="w-10 h-10 border-none rounded-full flex items-center justify-center backdrop-blur-sm bg-[#E5A93D] text-black shadow-[0_0_15px_rgba(229,169,61,0.5)]">
                            <Play
                              className="w-4 h-4 ml-0.5"
                              fill="currentColor"
                            />
                          </div>
                        </div>
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col justify-center py-2">
                        <div className="flex items-center gap-3 mb-3">
                          <span className="text-[#E5A93D] text-[10px] uppercase tracking-[0.2em] font-bold">
                            {isMovie ? "Movie" : "Series"}
                          </span>
                          <span className="w-1 h-1 rounded-full bg-white/20" />
                          <span className="text-neutral-500 text-xs font-light tracking-wider uppercase">
                            {new Date(item.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <h4 className="text-white text-xl md:text-2xl font-serif font-light group-hover:text-[#E5A93D] transition-colors duration-500 mb-2 truncate">
                          {title}
                        </h4>
                        <p className="text-neutral-400 font-light text-sm truncate">
                          {subtitle}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </motion.section>
        </main>
      </div>

      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onResultClick={(hit) => {
          setIsSearchOpen(false);
          const url =
            hit.type === "movie" ? `/movies/${hit.id}` : `/series/${hit.id}`;
          window.location.href = url;
        }}
      />
    </div>
  );
}
