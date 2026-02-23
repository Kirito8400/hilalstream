import { useState } from "react";
import { json } from "@remix-run/node";
import type { LoaderFunctionArgs, MetaFunction } from "@remix-run/node";
import { useLoaderData, useNavigate } from "@remix-run/react";
import {
  getCatalog,
  getSeriesById,
  getSeriesTrivia,
} from "~/data/catalog.server";
import SeriesModal from "~/components/SeriesModal";
import VideoPlayer from "~/components/VideoPlayer";
import Navbar from "~/components/Navbar";
import AISearch from "~/components/AISearch";
import { Series, Episode } from "~/types";

export const meta: MetaFunction<typeof loader> = ({ data }) => [
  {
    title: data ? `${data.series.title} — HilalStream` : "Series — HilalStream",
  },
  { name: "description", content: data?.series.description ?? "" },
];

export async function loader({ params }: LoaderFunctionArgs) {
  const id = params.id;
  if (!id) throw new Response("Not Found", { status: 404 });

  const series = await getSeriesById(id);
  if (!series) throw new Response("Series not found", { status: 404 });

  const trivia = getSeriesTrivia(series);
  const catalog = await getCatalog();

  return json({ series, trivia, catalog });
}

export default function SeriesPage() {
  const { series, trivia, catalog } = useLoaderData<typeof loader>();
  const navigate = useNavigate();
  const [playingEpisode, setPlayingEpisode] = useState<Episode | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const handleClose = () => navigate("/");

  return (
    <div className="min-h-screen bg-[#020617] text-white">
      <Navbar onSearchClick={() => setIsSearchOpen(true)} />

      {!isPlaying ? (
        <SeriesModal
          series={series}
          trivia={trivia}
          onClose={handleClose}
          onPlay={(ep) => {
            setPlayingEpisode(ep || series.seasons?.[0]?.episodes?.[0] || null);
            setIsPlaying(true);
          }}
        />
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

      <AISearch
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        catalog={catalog}
        onSeriesClick={(s: Series) => {
          setIsSearchOpen(false);
          navigate(`/series/${s.id}`);
        }}
      />
    </div>
  );
}
