import { json } from "@remix-run/node";
import type { LoaderFunctionArgs } from "@remix-run/node";
import { useLoaderData, Link } from "@remix-run/react";
import { requireAdminUser } from "~/utils/session.server";
import { prisma } from "~/db.server";
import {
  Film,
  Tv,
  ListVideo,
  TrendingUp,
  PlusCircle,
  Eye,
  LayoutTemplate,
  Image,
} from "lucide-react";

export async function loader({ request }: LoaderFunctionArgs) {
  await requireAdminUser(request);

  const [
    movieCount,
    seriesCount,
    episodeCount,
    playlistCount,
    sectionCount,
    trendingCount,
    heroSlideCount,
    recentMovies,
    recentSeries,
  ] = await Promise.all([
    prisma.movie.count(),
    prisma.series.count(),
    prisma.episode.count(),
    prisma.playlist.count(),
    prisma.section.count(),
    Promise.all([
      prisma.movie.count({ where: { trending: true } }),
      prisma.series.count({ where: { trending: true } }),
    ]).then(([m, s]) => m + s),
    prisma.heroSlide.count(),
    prisma.movie.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.series.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
  ]);

  return json({
    movieCount,
    seriesCount,
    episodeCount,
    playlistCount,
    sectionCount,
    trendingCount,
    heroSlideCount,
    recentMovies,
    recentSeries,
  });
}

export default function AdminDashboard() {
  const {
    movieCount,
    seriesCount,
    episodeCount,
    playlistCount,
    sectionCount,
    trendingCount,
    heroSlideCount,
    recentMovies,
    recentSeries,
  } = useLoaderData<typeof loader>();

  const stats = [
    {
      label: "Movies",
      value: movieCount,
      icon: Film,
      color: "amber",
      href: "/admin/movies",
    },
    {
      label: "Series",
      value: seriesCount,
      icon: Tv,
      color: "blue",
      href: "/admin/series",
    },
    {
      label: "Episodes",
      value: episodeCount,
      icon: Eye,
      color: "green",
      href: "/admin/series",
    },
    {
      label: "Playlists",
      value: playlistCount,
      icon: ListVideo,
      color: "purple",
      href: "/admin/playlists",
    },
    {
      label: "Hero Slides",
      value: heroSlideCount,
      icon: Image,
      color: "pink",
      href: "/admin/hero",
    },
    {
      label: "Sections",
      value: sectionCount,
      icon: LayoutTemplate,
      color: "teal",
      href: "/admin/sections",
    },
    {
      label: "Trending",
      value: trendingCount,
      icon: TrendingUp,
      color: "rose",
      href: "/admin/movies",
    },
  ];

  const colorMap: Record<string, string> = {
    amber: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    blue: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    green: "bg-green-500/10 text-green-400 border-green-500/20",
    purple: "bg-purple-500/10 text-purple-400 border-purple-500/20",
    teal: "bg-teal-500/10 text-teal-400 border-teal-500/20",
    rose: "bg-rose-500/10 text-rose-400 border-rose-500/20",
    pink: "bg-pink-500/10 text-pink-400 border-pink-500/20",
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-slate-400 text-sm mt-1">
            Overview of your content library
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            to="/admin/movies/new"
            className="flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-black font-semibold px-4 py-2 rounded-lg text-sm transition"
          >
            <PlusCircle size={16} />
            Add Movie
          </Link>
          <Link
            to="/admin/series/new"
            className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 text-white font-semibold px-4 py-2 rounded-lg text-sm transition"
          >
            <PlusCircle size={16} />
            Add Series
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {stats.map(({ label, value, icon: Icon, color, href }) => (
          <Link
            key={label}
            to={href}
            className="bg-slate-900 border border-slate-800 rounded-xl p-5 hover:border-slate-700 transition group"
          >
            <div
              className={`w-10 h-10 rounded-lg border flex items-center justify-center mb-3 ${colorMap[color]}`}
            >
              <Icon size={20} />
            </div>
            <div className="text-2xl font-bold text-white">{value}</div>
            <div className="text-sm text-slate-400 mt-0.5">{label}</div>
          </Link>
        ))}
      </div>

      {/* Recent Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Movies */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-white flex items-center gap-2">
              <Film size={16} className="text-amber-500" />
              Recent Movies
            </h2>
            <Link
              to="/admin/movies"
              className="text-xs text-amber-500 hover:underline"
            >
              View all →
            </Link>
          </div>
          {recentMovies.length === 0 ? (
            <div className="text-slate-500 text-sm py-4 text-center">
              No movies yet.
            </div>
          ) : (
            <div className="space-y-3">
              {recentMovies.map((m: any) => (
                <div key={m.id} className="flex items-center gap-3 group">
                  <div className="w-10 h-10 rounded bg-slate-800 overflow-hidden flex-shrink-0">
                    {m.thumbnailUrl ? (
                      <img
                        src={m.thumbnailUrl}
                        alt={m.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Film size={20} className="m-2 text-slate-600" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-white truncate">
                      {m.title}
                    </div>
                    <div className="text-xs text-slate-500">
                      {m.year} · {m.rating}
                    </div>
                  </div>
                  <Link
                    to={`/admin/movies/${m.id}/edit`}
                    className="text-xs text-slate-500 hover:text-amber-500 opacity-0 group-hover:opacity-100 transition"
                  >
                    Edit
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Series */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-white flex items-center gap-2">
              <Tv size={16} className="text-blue-400" />
              Recent Series
            </h2>
            <Link
              to="/admin/series"
              className="text-xs text-amber-500 hover:underline"
            >
              View all →
            </Link>
          </div>
          {recentSeries.length === 0 ? (
            <div className="text-slate-500 text-sm py-4 text-center">
              No series yet.
            </div>
          ) : (
            <div className="space-y-3">
              {recentSeries.map((s: any) => (
                <div key={s.id} className="flex items-center gap-3 group">
                  <div className="w-10 h-10 rounded bg-slate-800 overflow-hidden flex-shrink-0">
                    {s.thumbnailUrl ? (
                      <img
                        src={s.thumbnailUrl}
                        alt={s.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Tv size={20} className="m-2 text-slate-600" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-white truncate">
                      {s.title}
                    </div>
                    <div className="text-xs text-slate-500">
                      {s.year} · {s.rating}
                    </div>
                  </div>
                  <Link
                    to={`/admin/series/${s.id}/edit`}
                    className="text-xs text-slate-500 hover:text-amber-500 opacity-0 group-hover:opacity-100 transition"
                  >
                    Edit
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
