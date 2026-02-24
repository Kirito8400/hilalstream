import { useState } from "react";
import { json } from "@remix-run/node";
import type { LoaderFunctionArgs, MetaFunction } from "@remix-run/node";
import { useLoaderData, useNavigate } from "@remix-run/react";
import { getSeriesTrivia, getHeroSlides } from "~/data/catalog.server";
import { prisma } from "~/db.server";
import { Series, Episode, ContentItem } from "~/types";
import Navbar from "~/components/Navbar";
import BottomNavigation from "~/components/BottomNavigation";
import Hero from "~/components/Hero";
import ContentRow from "~/components/ContentRow";
import VideoPlayer from "~/components/VideoPlayer";
import SearchModal from "~/components/SearchModal";

export const meta: MetaFunction = () => [
  { title: "HilalStream — Stream the Best Arabic & Turkish Drama" },
  {
    name: "description",
    content:
      "HilalStream is the home of epic historical dramas, thrilling adventures, and award-winning Arabic and Turkish series.",
  },
];

export async function loader(_: LoaderFunctionArgs) {
  const sections = await prisma.section.findMany({
    where: { published: true },
    orderBy: { order: "asc" },
    include: {
      items: {
        orderBy: { order: "asc" },
        include: {
          movie: { include: { tags: { include: { tag: true } } } },
          series: {
            include: {
              tags: { include: { tag: true } },
              seasons: { include: { episodes: true } },
            },
          },
          episode: { include: { season: { include: { series: true } } } },
        },
      },
    },
  });

  const heroSlides = await getHeroSlides();

  const formattedSections = sections.map((s: any) => ({
    ...s,
    contentItems: s.items
      .map((i: any) => {
        if (i.movie) {
          return {
            id: `movie-${i.movie.id}`,
            title: i.movie.title,
            type: "movie",
            thumbnail: i.movie.thumbnailUrl,
            poster: i.movie.posterUrl,
            matchScore: i.movie.matchScore,
            rating: i.movie.rating,
            year: i.movie.year,
            tags: i.movie.tags.map((t: any) => t.tag.name),
            originalData: i.movie,
          } as ContentItem;
        } else if (i.series) {
          return {
            id: `series-${i.series.id}`,
            title: i.series.title,
            type: "series",
            thumbnail: i.series.thumbnailUrl,
            poster: i.series.posterUrl,
            matchScore: i.series.matchScore,
            rating: i.series.rating,
            year: i.series.year,
            seasonCount: i.series.seasons.length,
            tags: i.series.tags.map((t: any) => t.tag.name),
            // Remap series data to types.Series structure so that SeriesModal can use it
            originalData: {
              id: String(i.series.id),
              title: i.series.title,
              description: i.series.description,
              thumbnail: i.series.thumbnailUrl,
              poster: i.series.posterUrl,
              heroImage: i.series.heroImageUrl,
              rating: i.series.rating,
              year: i.series.year,
              matchScore: i.series.matchScore,
              tags: i.series.tags.map((t: any) => t.tag.name),
              cast: [], // Simplified for now since we don't query Cast for row items
              seasons: i.series.seasons.map((sec: any) => ({
                id: String(sec.id),
                number: sec.number,
                episodes: sec.episodes.map((e: any) => ({
                  id: String(e.id),
                  title: e.title,
                  duration: e.duration,
                  thumbnail: e.thumbnailUrl,
                  description: e.description,
                  videoUrl: e.videoUrl,
                })),
              })),
            },
          } as ContentItem;
        } else if (i.episode) {
          return {
            id: `ep-${i.episode.id}`,
            title: i.episode.title,
            type: "episode",
            thumbnail: i.episode.thumbnailUrl,
            poster: i.episode.thumbnailUrl,
            matchScore: 80,
            rating: "TV-14",
            duration: i.episode.duration,
            tags: [],
            originalData: i.episode,
          } as ContentItem;
        }
        return null;
      })
      .filter(Boolean) as ContentItem[],
  }));

  const triviaMap: Record<string, string> = {};
  heroSlides.forEach((slide) => {
    if (slide.series)
      triviaMap[slide.series.id] = getSeriesTrivia(slide.series);
  });

  return json({ sections: formattedSections, heroSlides, triviaMap });
}

export default function Index() {
  const { sections, heroSlides, triviaMap } = useLoaderData<typeof loader>();
  const navigate = useNavigate();

  const [playingVideoUrl, setPlayingVideoUrl] = useState<string | null>(null);
  const [playingVideoTitle, setPlayingVideoTitle] = useState<string>("");
  const [isPlaying, setIsPlaying] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const handleItemClick = (item: ContentItem) => {
    if (item.type === "series") {
      navigate(`/series/${item.originalData.id}`);
    } else if (item.type === "movie") {
      navigate(`/movies/${item.originalData.id}`);
    } else if (item.type === "episode") {
      setPlayingVideoTitle(item.title);
      setPlayingVideoUrl(item.originalData.videoUrl);
      setIsPlaying(true);
    }
  };

  const closeVideo = () => {
    setIsPlaying(false);
    setPlayingVideoUrl(null);
  };

  // ── Empty state (DB not seeded yet) ────────────────────────────────────────
  if (!heroSlides || heroSlides.length === 0) {
    return (
      <div className="min-h-screen bg-[#020617] text-white flex flex-col items-center justify-center gap-6 px-4 text-center">
        <div className="text-6xl">🎬</div>
        <h1 className="text-3xl font-bold">
          Hilal<span className="text-amber-500">Stream</span>
        </h1>
        <p className="text-slate-400 max-w-md">
          No content in the database yet. Run the seed command to populate the
          catalog, or add series via the admin panel.
        </p>
        <div className="font-mono text-sm bg-slate-900 border border-slate-700 rounded-lg px-6 py-4 text-left space-y-1">
          <p className="text-slate-500"># Run in your terminal:</p>
          <p className="text-amber-400">npx prisma migrate dev --name init</p>
          <p className="text-amber-400">npx tsx prisma/seed.ts</p>
        </div>
        <a
          href="/admin"
          className="bg-amber-500 hover:bg-amber-400 text-black font-bold px-6 py-2.5 rounded-lg transition"
        >
          Go to Admin Panel →
        </a>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white selection:bg-[#D4AF37] selection:text-black">
      <Navbar onSearchClick={() => setIsSearchOpen(true)} />
      <BottomNavigation onSearchClick={() => setIsSearchOpen(true)} />

      <Hero
        slides={heroSlides as any}
        onMoreInfo={(slide) => {
          if (slide.seriesId) navigate(`/series/${slide.seriesId}`);
          else if (slide.movieId) navigate(`/movies/${slide.movieId}`);
        }}
        onPlay={(slide) => {
          if (slide.series) {
            const firstEp = slide.series.seasons?.[0]?.episodes?.[0];
            setPlayingVideoTitle(
              firstEp
                ? `${slide.series.title} - ${firstEp.title}`
                : slide.series.title,
            );
            setPlayingVideoUrl(firstEp?.videoUrl || null);
            setIsPlaying(true);
          } else if (slide.movie) {
            setPlayingVideoTitle(slide.movie.title);
            setPlayingVideoUrl(slide.movie.videoUrl || null);
            setIsPlaying(true);
          }
        }}
      />

      <div className="pb-20 -mt-20 relative z-10 space-y-4 md:space-y-8">
        {sections.map((section: any) => (
          <ContentRow
            key={section.id}
            title={section.title}
            items={section.contentItems as any}
            onItemClick={handleItemClick}
            isPortrait={section.isPortrait}
          />
        ))}
      </div>

      {/* Footer */}
      <footer className="bg-black pt-24 pb-12 px-6 md:px-16 border-t border-white/5 font-sans mt-20 relative overflow-hidden">
        {/* Subtle ambient glow in footer */}
        <div className="absolute right-0 bottom-0 w-[500px] h-[500px] bg-[#D4AF37]/5 blur-[100px] rounded-full pointer-events-none translate-x-1/2 translate-y-1/2" />

        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-12 mb-16 relative z-10">
          <div>
            <h4 className="font-serif font-light tracking-widest text-[#D4AF37] mb-6 uppercase text-xs">
              Explore
            </h4>
            <ul className="space-y-4 text-[11px] font-medium tracking-[0.1em] text-neutral-500 uppercase">
              <li>
                <span className="hover:text-white transition-colors cursor-pointer group relative">
                  Home
                  <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-white transition-all duration-300 group-hover:w-full" />
                </span>
              </li>
              <li>
                <span className="hover:text-white transition-colors cursor-pointer group relative">
                  Series
                  <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-white transition-all duration-300 group-hover:w-full" />
                </span>
              </li>
              <li>
                <span className="hover:text-white transition-colors cursor-pointer group relative">
                  Movies
                  <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-white transition-all duration-300 group-hover:w-full" />
                </span>
              </li>
              <li>
                <span className="hover:text-white transition-colors cursor-pointer group relative">
                  Premiere
                  <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-white transition-all duration-300 group-hover:w-full" />
                </span>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-serif font-light tracking-widest text-[#D4AF37] mb-6 uppercase text-xs">
              Client Services
            </h4>
            <ul className="space-y-4 text-[11px] font-medium tracking-[0.1em] text-neutral-500 uppercase">
              <li>
                <span className="hover:text-white transition-colors cursor-pointer group relative">
                  Support
                  <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-white transition-all duration-300 group-hover:w-full" />
                </span>
              </li>
              <li>
                <span className="hover:text-white transition-colors cursor-pointer group relative">
                  Terms &amp; Conditions
                  <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-white transition-all duration-300 group-hover:w-full" />
                </span>
              </li>
              <li>
                <span className="hover:text-white transition-colors cursor-pointer group relative">
                  Privacy Policy
                  <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-white transition-all duration-300 group-hover:w-full" />
                </span>
              </li>
              <li>
                <span className="hover:text-white transition-colors cursor-pointer group relative">
                  Contact
                  <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-white transition-all duration-300 group-hover:w-full" />
                </span>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-serif font-light tracking-widest text-[#D4AF37] mb-6 uppercase text-xs">
              Social
            </h4>
            <ul className="space-y-4 text-[11px] font-medium tracking-[0.1em] text-neutral-500 uppercase">
              <li>
                <span className="hover:text-white transition-colors cursor-pointer group relative">
                  Instagram
                  <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-white transition-all duration-300 group-hover:w-full" />
                </span>
              </li>
              <li>
                <span className="hover:text-white transition-colors cursor-pointer group relative">
                  Twitter/X
                  <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-white transition-all duration-300 group-hover:w-full" />
                </span>
              </li>
              <li>
                <span className="hover:text-white transition-colors cursor-pointer group relative">
                  YouTube
                  <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-white transition-all duration-300 group-hover:w-full" />
                </span>
              </li>
            </ul>
          </div>
          <div className="col-span-2 md:col-span-1 border-l border-white/5 md:pl-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 rounded-full border border-[#D4AF37]/50 flex items-center justify-center bg-black">
                <div className="w-2.5 h-2.5 bg-gradient-to-r from-[#BF953F] to-[#B38728] rotate-45" />
              </div>
              <span className="text-xl font-bold tracking-tighter uppercase text-white">
                Hilal
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#BF953F] to-[#B38728]">
                  Stream
                </span>
              </span>
            </div>
            <p className="text-[11px] leading-loose text-neutral-500 font-light uppercase tracking-wider max-w-[250px]">
              The premiere destination for cinematic excellence. Uncompromising
              quality.
            </p>
          </div>
        </div>
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center border-t border-white/5 pt-8 z-10 relative">
          <p className="text-[10px] text-neutral-600 uppercase tracking-widest font-medium mb-4 md:mb-0">
            © {new Date().getFullYear()} HilalStream. All Rights Reserved.
          </p>
          <div className="flex items-center gap-4 text-[10px] text-neutral-600 uppercase tracking-widest font-medium">
            <span>Crafted with</span>
            <span className="w-4 h-[1px] bg-neutral-600" />
            <span>Remix</span>
          </div>
        </div>
      </footer>

      {isPlaying && (
        <VideoPlayer
          title={playingVideoTitle || "Video"}
          videoUrl={playingVideoUrl || undefined}
          onClose={closeVideo}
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
