import { ContentItem } from "~/types";
import { Play, Plus, ThumbsUp } from "lucide-react";

interface ContentCardProps {
  item: ContentItem;
  onClick: (item: ContentItem) => void;
  variant?: "portrait" | "landscape";
}

export default function ContentCard({
  item,
  onClick,
  variant = "landscape",
}: ContentCardProps) {
  return (
    <div
      className={`relative group cursor-pointer transition-all duration-500 z-0 hover:z-10 active:scale-[0.98] active:opacity-90 text-white font-sans flex-shrink-0
        ${
          variant === "portrait"
            ? "w-[140px] md:w-[220px] aspect-[2/3]"
            : "w-[240px] md:w-[340px] aspect-video"
        }
      `}
      onClick={() => onClick(item)}
    >
      <div className="absolute inset-0 bg-neutral-900 rounded-sm overflow-hidden border border-white/5 transition-colors duration-500 group-hover:border-[#D4AF37]/50">
        <img
          src={variant === "portrait" ? item.poster : item.thumbnail}
          alt={item.title}
          className="w-full h-full object-cover rounded-sm transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-110"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-500" />
      </div>

      {/* Hover Info Overlay */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-all duration-500 p-4 md:p-5 flex flex-col justify-end pointer-events-none">
        <div className="translate-y-4 group-hover:translate-y-0 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]">
          <h4 className="font-serif font-light text-xl md:text-2xl tracking-tight mb-3 line-clamp-1 drop-shadow-lg">
            {item.title}
          </h4>

          <div className="flex gap-3 mb-4 pointer-events-auto">
            <button className="relative overflow-hidden bg-white text-black rounded-sm w-8 h-8 flex items-center justify-center transition-transform duration-300 hover:scale-110 group/btn outline-none">
              <div className="absolute inset-0 bg-gradient-to-r from-[#BF953F] to-[#B38728] opacity-0 group-hover/btn:opacity-100 transition-opacity duration-300" />
              <Play
                size={14}
                fill="currentColor"
                className="relative z-10 transition-colors duration-300 ml-0.5"
              />
            </button>
            <button className="border border-white/30 text-white rounded-sm w-8 h-8 flex items-center justify-center hover:bg-white hover:text-black hover:border-white transition-all duration-300 outline-none">
              <Plus size={16} />
            </button>
            <button className="border border-white/30 text-white rounded-sm w-8 h-8 flex items-center justify-center hover:bg-white hover:text-black hover:border-white transition-all duration-300 ml-auto outline-none">
              <ThumbsUp size={14} />
            </button>
          </div>

          <div className="flex items-center gap-3 text-[9px] uppercase tracking-[0.15em] font-medium text-neutral-400 mb-2">
            <span className="text-[#D4AF37]">{item.matchScore}% Match</span>
            <span className="border border-white/20 px-1.5 py-0.5 text-white">
              {item.rating}
            </span>
            {item.type === "series" ? (
              <span className="text-white">{item.seasonCount} SSN</span>
            ) : item.type === "episode" ? (
              <span className="text-white">{item.duration}</span>
            ) : (
              <span className="text-white">{item.year}</span>
            )}
          </div>

          <div className="flex gap-2 flex-wrap items-center">
            {item.tags.slice(0, 2).map((tag, i) => (
              <span
                key={tag}
                className="text-[9px] uppercase tracking-widest text-neutral-500 flex items-center"
              >
                {i > 0 && (
                  <span className="w-1 h-1 bg-white/20 rounded-full mx-2" />
                )}
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
