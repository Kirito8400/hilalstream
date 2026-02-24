import {
  json,
  type LoaderFunctionArgs,
  type MetaFunction,
} from "@remix-run/node";
import { useLoaderData, Link } from "@remix-run/react";
import { requireUserId } from "~/utils/auth.server";
import { prisma } from "~/db.server";
import Navbar from "~/components/Navbar";
import { useState } from "react";
import SearchModal from "~/components/SearchModal";
import { LogOut } from "lucide-react";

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
    <div className="min-h-screen bg-[#020617] text-white">
      <Navbar onSearchClick={() => setIsSearchOpen(true)} />

      <div className="pt-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        {/* Profile Header */}
        <div className="flex flex-col md:flex-row items-center justify-between mb-12 gap-6 bg-slate-900/50 p-8 rounded-2xl border border-slate-800">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-amber-500 to-amber-300 flex items-center justify-center text-black text-3xl font-bold shadow-lg">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white mb-1">
                {user.name}
              </h1>
              <p className="text-slate-400">{user.email}</p>
            </div>
          </div>

          <form action="/logout" method="post">
            <button
              type="submit"
              className="flex items-center gap-2 px-6 py-2.5 bg-slate-800 hover:bg-red-500/20 text-slate-300 hover:text-red-500 border border-slate-700 hover:border-red-500/50 rounded-lg transition"
            >
              <LogOut size={18} />
              Sign Out
            </button>
          </form>
        </div>

        {/* Watchlist Section */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
            My Watchlist
          </h2>
          {user.watchlist.length === 0 ? (
            <div className="text-slate-500 bg-slate-900/40 p-8 rounded-xl border border-slate-800 border-dashed text-center">
              Your watchlist is empty. Discover content to add!
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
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
                    className="group relative rounded-lg overflow-hidden block aspect-[2/3] bg-slate-800"
                  >
                    <img
                      src={target.posterUrl || target.thumbnailUrl}
                      alt={target.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <span className="bg-amber-500 text-black px-3 py-1 text-xs font-bold rounded-full">
                        {isMovie ? "Movie" : "Series"}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Liked Content Section */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
            Liked Content
          </h2>
          {user.likes.length === 0 ? (
            <div className="text-slate-500 bg-slate-900/40 p-8 rounded-xl border border-slate-800 border-dashed text-center">
              You haven't liked any content yet.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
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
                    className="group relative rounded-lg overflow-hidden block aspect-[2/3] bg-slate-800"
                  >
                    <img
                      src={target.posterUrl || target.thumbnailUrl}
                      alt={target.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <span className="bg-amber-500 text-black px-3 py-1 text-xs font-bold rounded-full">
                        {isMovie ? "Movie" : "Series"}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Recently Watched History */}
        <div>
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
            Recently Watched
          </h2>
          {user.history.length === 0 ? (
            <div className="text-slate-500 bg-slate-900/40 p-8 rounded-xl border border-slate-800 border-dashed text-center">
              Your viewing history is empty.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {user.history.map((item) => {
                const isMovie = !!item.movie;
                const title = isMovie ? item.movie?.title : item.episode?.title;
                const subtitle = isMovie
                  ? "Movie"
                  : `${item.episode?.season.series.title} - S${item.episode?.season.number} E${item.episode?.order}`;
                const thumbnail = isMovie
                  ? item.movie?.thumbnailUrl
                  : item.episode?.thumbnailUrl;
                const link = isMovie
                  ? `/movies/${item.movie?.id}`
                  : `/series/${item.episode?.season.series.id}`;

                if (!title) return null;

                return (
                  <Link
                    key={item.id}
                    to={link}
                    className="flex gap-4 p-4 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-amber-500/50 transition group"
                  >
                    <div className="w-32 aspect-video bg-slate-800 rounded-lg overflow-hidden flex-shrink-0">
                      <img
                        src={thumbnail}
                        alt={title}
                        className="w-full h-full object-cover group-hover:opacity-80 transition"
                      />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-center">
                      <h4 className="text-white font-bold truncate group-hover:text-amber-400 transition">
                        {title}
                      </h4>
                      <p className="text-sm text-slate-400 mt-1">{subtitle}</p>
                      <p className="text-xs text-slate-500 mt-2">
                        {new Date(item.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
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
