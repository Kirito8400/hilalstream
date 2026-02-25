import { useRef } from "react";
import { ContentItem } from "~/types";
import ContentCard from "~/components/ContentCard";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";

interface ContentRowProps {
  title: string;
  items: ContentItem[];
  onItemClick: (item: ContentItem) => void;
  isPortrait?: boolean;
}

export default function ContentRow({
  title,
  items,
  onItemClick,
  isPortrait = true, // By default we want the portrait cards like in the design
}: ContentRowProps) {
  const rowRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: "left" | "right") => {
    if (rowRef.current) {
      const { scrollLeft, clientWidth } = rowRef.current;
      const scrollTo =
        direction === "left"
          ? scrollLeft - clientWidth / 1.5
          : scrollLeft + clientWidth / 1.5;
      rowRef.current.scrollTo({ left: scrollTo, behavior: "smooth" });
    }
  };

  if (items.length === 0) return null;

  return (
    <div className="relative group/row font-sans py-4">
      {/* Title */}
      <div className="px-6 md:px-12 mb-6 pointer-events-auto">
        <h2 className="text-xl md:text-2xl font-bold text-white tracking-wide">
          {title}
        </h2>
      </div>

      <div className="relative">
        <button
          onClick={() => scroll("left")}
          className="hidden md:flex absolute -left-4 md:left-2 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full z-20 items-center justify-center bg-black/60 text-white backdrop-blur-md border border-white/5 opacity-0 group-hover/row:opacity-100 hover:border-[#E5A93D] hover:text-[#E5A93D] transition-all duration-300 outline-none"
        >
          <ChevronLeft size={24} strokeWidth={2} />
        </button>

        <div
          ref={rowRef}
          className="flex gap-4 md:gap-5 overflow-x-auto no-scrollbar px-6 md:px-12 scroll-smooth after:content-[''] after:shrink-0 after:w-6 md:after:w-12 pb-4 pt-2"
        >
          {items.map((item, index) => (
            <motion.div
              key={item.id}
              className="shrink-0"
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{
                duration: 0.5,
                delay: index * 0.05,
                ease: "easeOut",
              }}
            >
              <ContentCard
                item={item}
                onClick={onItemClick}
                variant={isPortrait ? "portrait" : "landscape"}
              />
            </motion.div>
          ))}
        </div>

        <button
          onClick={() => scroll("right")}
          className="hidden md:flex absolute -right-4 md:right-2 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full z-20 items-center justify-center bg-black/60 text-white backdrop-blur-md border border-white/5 opacity-0 group-hover/row:opacity-100 hover:border-[#E5A93D] hover:text-[#E5A93D] transition-all duration-300 outline-none"
        >
          <ChevronRight size={24} strokeWidth={2} />
        </button>
      </div>
    </div>
  );
}
