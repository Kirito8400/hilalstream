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
  isPortrait = false,
}: ContentRowProps) {
  const rowRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: "left" | "right") => {
    if (rowRef.current) {
      const { scrollLeft, clientWidth } = rowRef.current;
      const scrollTo =
        direction === "left"
          ? scrollLeft - clientWidth / 2
          : scrollLeft + clientWidth / 2;
      rowRef.current.scrollTo({ left: scrollTo, behavior: "smooth" });
    }
  };

  if (items.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className="py-8 relative group/row font-sans"
    >
      <div className="flex items-center gap-3 mb-4 md:mb-6 px-5 md:px-16">
        <span className="w-1.5 h-6 bg-gradient-to-b from-[#BF953F] to-[#B38728] block" />
        <h2 className="text-xl md:text-2xl lg:text-3xl font-serif font-light tracking-tight text-white">
          {title}
        </h2>
      </div>

      <div className="relative">
        <button
          onClick={() => scroll("left")}
          className="hidden md:block absolute left-0 top-1/2 -translate-y-1/2 z-20 bg-black/60 p-3 text-white backdrop-blur-md border border-white/5 opacity-0 group-hover/row:opacity-100 hover:border-[#D4AF37]/50 hover:text-[#D4AF37] transition-all duration-300 outline-none"
        >
          <ChevronLeft size={24} strokeWidth={1.5} />
        </button>

        <div
          ref={rowRef}
          className="flex gap-4 md:gap-6 overflow-x-auto no-scrollbar py-4 px-5 md:px-16 scroll-smooth snap-x snap-mandatory after:content-[''] after:shrink-0 after:w-1 md:after:w-10"
        >
          {items.map((item, index) => (
            <motion.div
              key={item.id}
              className="md:snap-start shrink-0"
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
          className="hidden md:block absolute right-0 top-1/2 -translate-y-1/2 z-20 bg-black/60 p-3 text-white backdrop-blur-md border border-white/5 opacity-0 group-hover/row:opacity-100 hover:border-[#D4AF37]/50 hover:text-[#D4AF37] transition-all duration-300 outline-none"
        >
          <ChevronRight size={24} strokeWidth={1.5} />
        </button>
      </div>
    </motion.div>
  );
}
