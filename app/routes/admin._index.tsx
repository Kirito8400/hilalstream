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
    amber: "text-[#E5A93D]",
    blue: "text-white",
    green: "text-white",
    purple: "text-[#E5A93D]",
    teal: "text-white",
    rose: "text-[#E5A93D]",
    pink: "text-white",
  };

  return (
    <div className="space-y-12 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl md:text-5xl font-serif font-light text-white tracking-tight">
            System <span className="text-[#E5A93D]">Overview</span>
          </h1>
          <p className="text-sm font-light text-neutral-400 mt-2 tracking-wide uppercase">
            Platform Content Analytics
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
          <Link
            to="/admin/movies/new"
            className="group flex items-center justify-center sm:justify-start gap-2 bg-[#E5A93D] text-black font-bold px-6 py-3 hover:bg-white transition-colors duration-300 rounded-full w-full sm:w-auto"
          >
            <PlusCircle size={18} />
            <span className="uppercase tracking-[0.1em] text-xs">
              New Movie
            </span>
          </Link>
          <Link
            to="/admin/series/new"
            className="group flex items-center justify-center sm:justify-start gap-2 border border-white/20 text-white font-bold px-6 py-3 hover:border-[#E5A93D] hover:text-[#E5A93D] transition-colors duration-300 rounded-full w-full sm:w-auto"
          >
            <PlusCircle size={18} />
            <span className="uppercase tracking-[0.1em] text-xs">
              New Series
            </span>
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-4">
        {stats.map(({ label, value, icon: Icon, color, href }) => (
          <Link
            key={label}
            to={href}
            className="group relative bg-[#020617] border border-white/5 rounded-2xl p-6 flex flex-col items-center justify-center text-center overflow-hidden hover:border-[#E5A93D] hover:shadow-[0_0_15px_rgba(229,169,61,0.1)] transition-all duration-500"
          >
            <div
              className={`mb-4 relative z-10 transition-transform duration-500 group-hover:scale-110 group-hover:-translate-y-1 ${colorMap[color]}`}
            >
              <Icon size={24} strokeWidth={1.5} />
            </div>
            <div className="text-4xl font-serif font-light text-white relative z-10">
              {value}
            </div>
            <div className="text-[10px] text-neutral-500 uppercase tracking-[0.2em] mt-2 font-bold relative z-10">
              {label}
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          </Link>
        ))}
      </div>

      {/* Recent Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Movies */}
        <div className="border border-white/5 bg-[#020617] rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between p-6 border-b border-white/5">
            <h2 className="text-sm font-bold text-white uppercase tracking-[0.15em] flex items-center gap-3">
              <Film size={16} className="text-[#E5A93D]" />
              Recent Movies
            </h2>
            <Link
              to="/admin/movies"
              className="text-[10px] text-neutral-500 uppercase tracking-[0.2em] font-bold hover:text-white transition-colors"
            >
              View All
            </Link>
          </div>
          {recentMovies.length === 0 ? (
            <div className="text-neutral-500 text-sm py-12 text-center uppercase tracking-widest font-light">
              No intelligence found
            </div>
          ) : (
            <div className="divide-y divide-white/5">
              {recentMovies.map((m: any) => (
                <div
                  key={m.id}
                  className="flex items-center gap-4 p-4 group hover:bg-white/5 transition-colors"
                >
                  <div className="w-12 h-16 bg-[#111] shrink-0 border border-white/10 relative overflow-hidden group-hover:border-white/30 transition-colors">
                    {m.thumbnailUrl ? (
                      <img
                        src={m.thumbnailUrl}
                        alt={m.title}
                        className="w-full h-full object-cover scale-100 group-hover:scale-105 transition-transform duration-700"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Film size={16} className="text-neutral-600" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-bold text-white truncate group-hover:text-[#E5A93D] transition-colors">
                      {m.title}
                    </div>
                    <div className="text-xs text-neutral-500 uppercase tracking-widest mt-1">
                      {m.year} // {m.rating}
                    </div>
                  </div>
                  <Link
                    to={`/admin/movies/${m.id}/edit`}
                    className="text-[10px] text-neutral-500 uppercase font-bold tracking-[0.2em] px-4 py-2 border border-white/10 rounded-full hover:border-[#E5A93D] hover:text-[#E5A93D] transition-all opacity-0 group-hover:opacity-100 translate-x-4 group-hover:translate-x-0 duration-300"
                  >
                    Edit
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Series */}
        <div className="border border-white/5 bg-[#020617] rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between p-6 border-b border-white/5">
            <h2 className="text-sm font-bold text-white uppercase tracking-[0.15em] flex items-center gap-3">
              <Tv size={16} className="text-white" />
              Recent Series
            </h2>
            <Link
              to="/admin/series"
              className="text-[10px] text-neutral-500 uppercase tracking-[0.2em] font-bold hover:text-white transition-colors"
            >
              View All
            </Link>
          </div>
          {recentSeries.length === 0 ? (
            <div className="text-neutral-500 text-sm py-12 text-center uppercase tracking-widest font-light">
              No intelligence found
            </div>
          ) : (
            <div className="divide-y divide-white/5">
              {recentSeries.map((s: any) => (
                <div
                  key={s.id}
                  className="flex items-center gap-4 p-4 group hover:bg-white/5 transition-colors"
                >
                  <div className="w-12 h-16 bg-[#111] shrink-0 border border-white/10 relative overflow-hidden group-hover:border-white/30 transition-colors">
                    {s.thumbnailUrl ? (
                      <img
                        src={s.thumbnailUrl}
                        alt={s.title}
                        className="w-full h-full object-cover scale-100 group-hover:scale-105 transition-transform duration-700"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Tv size={16} className="text-neutral-600" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-bold text-white truncate group-hover:text-[#E5A93D] transition-colors">
                      {s.title}
                    </div>
                    <div className="text-xs text-neutral-500 uppercase tracking-widest mt-1">
                      {s.year} // {s.rating}
                    </div>
                  </div>
                  <Link
                    to={`/admin/series/${s.id}/edit`}
                    className="text-[10px] text-neutral-500 uppercase font-bold tracking-[0.2em] px-4 py-2 border border-white/10 rounded-full hover:border-[#E5A93D] hover:text-[#E5A93D] transition-all opacity-0 group-hover:opacity-100 translate-x-4 group-hover:translate-x-0 duration-300"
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
