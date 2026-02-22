import { useState } from "react";
import { json } from "@remix-run/node";
import type { LoaderFunctionArgs, MetaFunction } from "@remix-run/node";
import { useLoaderData } from "@remix-run/react";
import { getCatalog, getSeriesTrivia } from "~/data/catalog.server";
import { Series } from "~/types";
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
  const catalog = await getCatalog();
  // Pre-compute trivia for all series on the server so we never import
  // catalog.server in the client bundle
  const triviaMap: Record<string, string> = {};
  for (const s of catalog) {
    triviaMap[s.id] = getSeriesTrivia(s);
  }
  return json({ catalog, triviaMap });
}

export default function Index() {
  const { catalog, triviaMap } = useLoaderData<typeof loader>();

  const [selectedSeries, setSelectedSeries] = useState<Series | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const heroContent = catalog[0];
  const trendingSeries = catalog.filter((s) => s.trending);
  const historySeries = catalog.filter((s) => s.tags.includes("History"));
  const actionSeries = catalog.filter((s) => s.tags.includes("Action"));
  const dramaSeries = catalog.filter((s) => s.tags.includes("Drama"));

  const trivia = selectedSeries ? triviaMap[selectedSeries.id] : undefined;

  const handleSeriesClick = (series: Series) => {
    setSelectedSeries(series);
    setIsPlaying(false);
  };

  const closeVideo = () => setIsPlaying(false);

  return (
    <div className="min-h-screen bg-[#020617] text-white selection:bg-amber-500/30">
      <Navbar onSearchClick={() => setIsSearchOpen(true)} />

      <Hero
        series={heroContent}
        onMoreInfo={handleSeriesClick}
        onPlay={() => {
          setSelectedSeries(heroContent);
          setIsPlaying(true);
        }}
      />

      <div className="pb-20 -mt-20 relative z-10 space-y-4 md:space-y-8">
        <ContentRow
          title="Trending Now"
          series={trendingSeries}
          onSeriesClick={handleSeriesClick}
        />

        <ContentRow
          title="Epic Historical Dramas"
          series={historySeries}
          onSeriesClick={handleSeriesClick}
          isPortrait
        />

        <ContentRow
          title="Action Packed"
          series={actionSeries}
          onSeriesClick={handleSeriesClick}
        />

        <ContentRow
          title="Critically Acclaimed Dramas"
          series={dramaSeries}
          onSeriesClick={handleSeriesClick}
        />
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
          onPlay={() => setIsPlaying(true)}
        />
      )}

      {isPlaying && selectedSeries && (
        <VideoPlayer title={selectedSeries.title} onClose={closeVideo} />
      )}

      <AISearch
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        catalog={catalog}
        onSeriesClick={(s) => {
          setIsSearchOpen(false);
          handleSeriesClick(s);
        }}
      />
    </div>
  );
}
