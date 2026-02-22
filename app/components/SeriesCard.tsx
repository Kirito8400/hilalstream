import { Series } from "~/types";
import { Play, Plus, ThumbsUp } from "lucide-react";

interface SeriesCardProps {
  series: Series;
  onClick: (series: Series) => void;
  variant?: "portrait" | "landscape";
}

export default function SeriesCard({
  series,
  onClick,
  variant = "landscape",
}: SeriesCardProps) {
  return (
    <div
      className={`relative group cursor-pointer transition-all duration-300 z-0 hover:z-10 hover:scale-105 flex-shrink-0
        ${
          variant === "portrait"
            ? "w-[160px] md:w-[200px] h-[240px] md:h-[300px]"
            : "w-[260px] md:w-[320px] h-[146px] md:h-[180px]"
        }
      `}
      onClick={() => onClick(series)}
    >
      <img
        src={variant === "portrait" ? series.poster : series.thumbnail}
        alt={series.title}
        className="w-full h-full object-cover rounded-md shadow-lg group-hover:shadow-2xl transition-all duration-300 brightness-90 group-hover:brightness-110"
        loading="lazy"
      />

      {/* Hover Info Overlay */}
      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-md p-4 flex flex-col justify-end">
        <h4 className="text-white font-bold text-sm md:text-lg drop-shadow-md line-clamp-1">
          {series.title}
        </h4>

        <div className="flex gap-2 mt-2">
          <button className="bg-white text-black rounded-full p-1.5 hover:bg-amber-500 hover:text-white transition-colors">
            <Play size={16} fill="currentColor" />
          </button>
          <button className="border border-gray-400 text-white rounded-full p-1.5 hover:border-white hover:bg-white/10 transition-colors">
            <Plus size={16} />
          </button>
          <button className="border border-gray-400 text-white rounded-full p-1.5 hover:border-white hover:bg-white/10 transition-colors ml-auto">
            <ThumbsUp size={16} />
          </button>
        </div>

        <div className="flex items-center gap-2 mt-2 text-xs font-semibold text-green-400">
          <span>{series.matchScore}% Match</span>
          <span className="border border-gray-500 px-1 text-gray-300 rounded text-[10px]">
            {series.rating}
          </span>
          <span className="text-gray-300">{series.seasons.length} Seasons</span>
        </div>

        <div className="mt-1 flex gap-2 flex-wrap">
          {series.tags.slice(0, 2).map((tag) => (
            <span
              key={tag}
              className="text-[10px] text-gray-300 flex items-center"
            >
              <span className="w-1 h-1 bg-amber-500 rounded-full mr-1"></span>
              {tag}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
