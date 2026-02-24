import { useState, useEffect } from "react";
import { Link, useRouteLoaderData } from "@remix-run/react";
import { Search, Bell, User as UserIcon } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface NavbarProps {
  onSearchClick: () => void;
}

export default function Navbar({ onSearchClick }: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const rootData = useRouteLoaderData<{ user: any }>("root");
  const user = rootData?.user;

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className={`flex fixed top-0 left-0 right-0 z-50 transition-all duration-700 px-4 md:px-16 py-3 md:py-5 items-center justify-between font-sans ${
        isScrolled
          ? "bg-black/80 backdrop-blur-xl border-b border-white/5"
          : "bg-gradient-to-b from-black/90 via-black/50 to-transparent"
      }`}
    >
      <div className="flex items-center gap-12">
        {/* Logo */}
        <Link
          to="/"
          className="flex items-center gap-2 md:gap-3 cursor-pointer group outline-none"
        >
          <div className="w-8 h-8 md:w-10 md:h-10 rounded-full border border-[#D4AF37]/30 flex items-center justify-center bg-black/50 shadow-[0_0_15px_rgba(212,175,55,0.05)] relative overflow-hidden transition-all duration-500 group-hover:border-[#D4AF37]/60 group-hover:shadow-[0_0_20px_rgba(212,175,55,0.2)]">
            <div className="absolute inset-0 bg-gradient-to-br from-[#BF953F] via-[#FCF6BA] to-[#B38728] opacity-10" />
            <div className="w-2.5 h-2.5 md:w-3.5 md:h-3.5 bg-gradient-to-r from-[#BF953F] to-[#B38728] rotate-45 group-hover:rotate-180 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]" />
          </div>
          <span className="text-xl md:text-2xl font-extrabold tracking-tighter uppercase text-white transition-opacity group-hover:opacity-90">
            Hilal
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#BF953F] via-[#FCF6BA] to-[#B38728]">
              Stream
            </span>
          </span>
        </Link>

        {/* Desktop Links */}
        <ul className="hidden lg:flex items-center gap-8 text-[11px] uppercase tracking-[0.2em] font-medium text-neutral-400">
          <li>
            <Link
              to="/"
              className="relative text-white hover:text-white transition-colors duration-300 pb-1 group"
            >
              Home
              <span className="absolute bottom-0 left-0 w-full h-[1px] bg-[#D4AF37]" />
            </Link>
          </li>
          <li>
            <Link
              to="/series"
              className="relative hover:text-white transition-colors duration-300 pb-1 group"
            >
              Series
              <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-[#D4AF37] transition-all duration-300 group-hover:w-full" />
            </Link>
          </li>
          <li>
            <Link
              to="/movies"
              className="relative hover:text-white transition-colors duration-300 pb-1 group"
            >
              Movies
              <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-[#D4AF37] transition-all duration-300 group-hover:w-full" />
            </Link>
          </li>
          <li>
            <span className="relative hover:text-white transition-colors duration-300 pb-1 group cursor-pointer">
              New &amp; Popular
              <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-[#D4AF37] transition-all duration-300 group-hover:w-full" />
            </span>
          </li>
          <li>
            <span className="relative hover:text-white transition-colors duration-300 pb-1 group cursor-pointer">
              My List
              <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-[#D4AF37] transition-all duration-300 group-hover:w-full" />
            </span>
          </li>
        </ul>
      </div>

      <div className="hidden md:flex items-center gap-6">
        {/* Search Trigger */}
        <button
          onClick={onSearchClick}
          className="flex items-center gap-3 bg-white/5 hover:bg-white/10 px-5 py-2 rounded-full border border-white/10 hover:border-[#D4AF37]/50 transition-all duration-300 group outline-none"
        >
          <Search
            size={16}
            className="text-neutral-400 group-hover:text-[#D4AF37] transition-colors duration-300"
          />
          <span className="text-[10px] uppercase tracking-[0.15em] font-medium text-neutral-400 group-hover:text-white transition-colors duration-300 hidden md:inline">
            Search
          </span>
        </button>

        {user ? (
          <div className="flex items-center gap-5">
            <button className="text-neutral-400 hover:text-white transition-colors duration-300 hidden md:block outline-none relative group">
              <Bell
                size={20}
                className="group-hover:text-[#D4AF37] transition-colors"
              />
              {/* Optional unread indicator dot */}
              <span className="absolute top-0 right-0 w-2 h-2 bg-[#D4AF37] rounded-full border border-black shadow-[0_0_5px_rgba(212,175,55,0.5)]"></span>
            </button>
            <Link
              to="/profile"
              className="flex items-center gap-3 cursor-pointer group outline-none"
            >
              <div className="w-10 h-10 rounded-full bg-neutral-900 flex items-center justify-center border border-white/10 group-hover:border-[#D4AF37]/50 transition-all duration-300 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-[#BF953F] via-[#FCF6BA] to-[#B38728] opacity-0 group-hover:opacity-10 transition-opacity duration-300" />
                <UserIcon
                  size={18}
                  className="text-neutral-400 group-hover:text-[#D4AF37] transition-colors duration-300 relative z-10"
                />
              </div>
              <span className="text-[11px] uppercase tracking-[0.15em] font-medium text-neutral-300 group-hover:text-white transition-colors duration-300 hidden md:block">
                {user.name.split(" ")[0]}
              </span>
            </Link>
          </div>
        ) : (
          <Link
            to="/login"
            className="relative group overflow-hidden bg-white text-black px-6 py-2.5 rounded-none font-bold text-[10px] uppercase tracking-[0.2em] transition-all duration-500 hover:shadow-[0_0_20px_rgba(255,255,255,0.1)] outline-none"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-[#BF953F] via-[#FCF6BA] to-[#B38728] opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <span className="relative z-10 transition-colors duration-500">
              Sign In
            </span>
          </Link>
        )}
      </div>
    </motion.nav>
  );
}
