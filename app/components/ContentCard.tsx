import { ContentItem } from "~/types";

interface ContentCardProps {
  item: ContentItem;
  onClick: (item: ContentItem) => void;
  variant?: "portrait" | "landscape";
}

export default function ContentCard({
  item,
  onClick,
  variant = "portrait", // Let's make portrait the default to match the design style
}: ContentCardProps) {
  return (
    <div
      className={`relative group cursor-pointer transition-all duration-500 z-0 hover:z-10 bg-neutral-900 border border-transparent hover:border-[#E5A93D] hover:shadow-[0_0_20px_rgba(229,169,61,0.3)] flex-shrink-0 rounded-2xl overflow-hidden
        ${
          variant === "portrait"
            ? "w-[150px] md:w-[200px] aspect-[11/15]" // specific aspect ratio fitting standard movie posters
            : "w-[240px] md:w-[320px] aspect-video"
        }
      `}
      onClick={() => onClick(item)}
    >
      <img
        src={variant === "portrait" ? item.poster : item.thumbnail}
        alt={item.title}
        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        loading="lazy"
      />
      {/* Subtle bottom gradient to add depth */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#020617]/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
    </div>
  );
}
