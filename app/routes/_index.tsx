import { useState } from "react";
import { json } from "@remix-run/node";
import type { LoaderFunctionArgs, MetaFunction } from "@remix-run/node";
import { useLoaderData } from "@remix-run/react";
import { getSeriesTrivia } from "~/data/catalog.server";
import { prisma } from "~/db.server";
import { Series, Episode, ContentItem } from "~/types";
import Navbar from "~/components/Navbar";
import Hero from "~/components/Hero";
import ContentRow from "~/components/ContentRow";
import SeriesModal from "~/components/SeriesModal";
import VideoPlayer from "~/components/VideoPlayer";
import AISearch from "~/components/AISearch";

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

  const heroContentRaw = await prisma.series.findFirst({
    where: { trending: true, published: true },
    include: {
      seasons: { include: { episodes: true } },
      tags: { include: { tag: true } },
      cast: { include: { castMember: true } },
    },
  });

  // map Prisma Series to ~types.ts Series structure for Hero
  const heroSeries: Series | null = heroContentRaw
    ? {
        id: String(heroContentRaw.id),
        title: heroContentRaw.title,
        description: heroContentRaw.description,
        thumbnail: heroContentRaw.thumbnailUrl,
        poster: heroContentRaw.posterUrl,
        heroImage: heroContentRaw.heroImageUrl,
        rating: heroContentRaw.rating,
        year: heroContentRaw.year,
        matchScore: heroContentRaw.matchScore,
        trending: heroContentRaw.trending,
        tags: heroContentRaw.tags.map((t) => t.tag.name),
        cast: heroContentRaw.cast.map((c) => c.castMember.name),
        seasons: heroContentRaw.seasons.map((s) => ({
          id: String(s.id),
          number: s.number,
          title: s.title,
          episodes: s.episodes.map((e) => ({
            id: String(e.id),
            title: e.title,
            duration: e.duration,
            thumbnail: e.thumbnailUrl,
            description: e.description,
            videoUrl: e.videoUrl,
          })),
        })),
      }
    : null;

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
  if (heroSeries) triviaMap[heroSeries.id] = getSeriesTrivia(heroSeries);
  // Optional: loop over sections to get trivia for series items if needed

  return json({ sections: formattedSections, heroSeries, triviaMap });
}

export default function Index() {
  const { sections, heroSeries, triviaMap } = useLoaderData<typeof loader>();

  const [selectedSeries, setSelectedSeries] = useState<Series | null>(null);
  const [playingVideoUrl, setPlayingVideoUrl] = useState<string | null>(null);
  const [playingVideoTitle, setPlayingVideoTitle] = useState<string>("");
  const [isPlaying, setIsPlaying] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const trivia = selectedSeries ? triviaMap[selectedSeries.id] : undefined;

  const handleItemClick = (item: ContentItem) => {
    if (item.type === "series") {
      setSelectedSeries(item.originalData);
      setIsPlaying(false);
    } else if (item.type === "movie") {
      setPlayingVideoTitle(item.title);
      setPlayingVideoUrl(item.originalData.videoUrl);
      setIsPlaying(true);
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
  if (!heroSeries) {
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
    <div className="min-h-screen bg-[#020617] text-white selection:bg-amber-500/30">
      <Navbar onSearchClick={() => setIsSearchOpen(true)} />

      <Hero
        series={heroSeries}
        onMoreInfo={(s) => setSelectedSeries(s)}
        onPlay={() => {
          setSelectedSeries(heroSeries);
          const firstEp = heroSeries?.seasons?.[0]?.episodes?.[0];
          setPlayingVideoTitle(
            firstEp
              ? `${heroSeries.title} - ${firstEp.title}`
              : heroSeries.title,
          );
          setPlayingVideoUrl(firstEp?.videoUrl || null);
          setIsPlaying(true);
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
      <footer className="bg-black/50 py-12 px-4 md:px-12 text-center md:text-left border-t border-slate-900">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
          <div>
            <h4 className="font-bold text-gray-400 mb-4">Navigation</h4>
            <ul className="space-y-2 text-sm text-gray-500">
              <li className="hover:underline cursor-pointer">Home</li>
              <li className="hover:underline cursor-pointer">Series</li>
              <li className="hover:underline cursor-pointer">Movies</li>
              <li className="hover:underline cursor-pointer">New Releases</li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-gray-400 mb-4">Support</h4>
            <ul className="space-y-2 text-sm text-gray-500">
              <li className="hover:underline cursor-pointer">Help Center</li>
              <li className="hover:underline cursor-pointer">
                Terms of Service
              </li>
              <li className="hover:underline cursor-pointer">Privacy Policy</li>
              <li className="hover:underline cursor-pointer">Contact Us</li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-gray-400 mb-4">Connect</h4>
            <ul className="space-y-2 text-sm text-gray-500">
              <li className="hover:underline cursor-pointer">Facebook</li>
              <li className="hover:underline cursor-pointer">Instagram</li>
              <li className="hover:underline cursor-pointer">Twitter</li>
              <li className="hover:underline cursor-pointer">YouTube</li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-gray-400 mb-4">HilalStream</h4>
            <p className="text-sm text-gray-600">
              The best in Arabic and Turkish drama streaming, bringing stories
              of heritage and heroism to your screen.
            </p>
          </div>
        </div>
        <div className="text-gray-600 text-sm flex flex-col md:flex-row justify-between items-center border-t border-slate-900 pt-8">
          <p>© 2024 HilalStream. All rights reserved.</p>
          <p>Designed with Remix &amp; React Router</p>
        </div>
      </footer>

      {/* Modals & Overlays */}
      {selectedSeries && !isPlaying && (
        <SeriesModal
          series={selectedSeries}
          trivia={trivia}
          onClose={() => setSelectedSeries(null)}
          onPlay={(ep) => {
            const epToPlay = ep || selectedSeries.seasons?.[0]?.episodes?.[0];
            setPlayingVideoTitle(
              epToPlay
                ? `${selectedSeries.title} - ${epToPlay.title}`
                : selectedSeries.title,
            );
            setPlayingVideoUrl(epToPlay?.videoUrl || null);
            setIsPlaying(true);
          }}
        />
      )}

      {isPlaying && (
        <VideoPlayer
          title={playingVideoTitle || "Video"}
          videoUrl={playingVideoUrl || undefined}
          onClose={closeVideo}
        />
      )}

      <AISearch
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        catalog={[]} // Will refactor search later if needed, passing empty array for now
        onSeriesClick={(s) => {
          setIsSearchOpen(false);
          setSelectedSeries(s);
        }}
      />
    </div>
  );
}
