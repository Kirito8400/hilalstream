import { useState, useEffect } from "react";
import { Link } from "@remix-run/react";
import { Search, Bell, Sparkles } from "lucide-react";

interface NavbarProps {
  onSearchClick: () => void;
}

export default function Navbar({ onSearchClick }: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-500 px-4 md:px-12 py-4 flex items-center justify-between ${
        isScrolled
          ? "bg-[#020617]/90 backdrop-blur-md shadow-lg"
          : "bg-gradient-to-b from-black/80 to-transparent"
      }`}
    >
      <div className="flex items-center gap-8">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-1 cursor-pointer group">
          <div className="w-8 h-8 rounded-full border-2 border-amber-500 flex items-center justify-center">
            <div className="w-3 h-3 bg-amber-500 rotate-45 group-hover:rotate-90 transition-transform duration-500"></div>
          </div>
          <span className="text-2xl font-bold tracking-tighter text-white">
            Hilal<span className="text-amber-500">Stream</span>
          </span>
        </Link>

        {/* Desktop Links */}
        <ul className="hidden md:flex gap-6 text-sm font-medium text-gray-300">
          <li>
            <Link to="/" className="text-white hover:text-amber-500 transition">
              Home
            </Link>
          </li>
          <li className="hover:text-amber-500 cursor-pointer transition">
            Series
          </li>
          <li className="hover:text-amber-500 cursor-pointer transition">
            Movies
          </li>
          <li className="hover:text-amber-500 cursor-pointer transition">
            New &amp; Popular
          </li>
          <li className="hover:text-amber-500 cursor-pointer transition">
            My List
          </li>
        </ul>
      </div>

      <div className="flex items-center gap-4 text-white">
        {/* AI Search Trigger */}
        <button
          onClick={onSearchClick}
          className="flex items-center gap-2 bg-slate-800/60 hover:bg-slate-700/80 px-3 py-1.5 rounded-full border border-slate-600 hover:border-amber-500/50 transition-all group"
        >
          <Sparkles
            size={14}
            className="text-amber-500 group-hover:rotate-12 transition-transform"
          />
          <span className="text-xs font-semibold text-gray-300 group-hover:text-white hidden md:inline">
            AI Search
          </span>
          <Search size={16} className="md:hidden" />
        </button>

        <button className="hover:text-amber-500 transition">
          <Bell size={20} />
        </button>

        <div className="flex items-center gap-2 cursor-pointer group relative">
          <div className="w-8 h-8 rounded overflow-hidden border border-transparent group-hover:border-amber-500 transition">
            <img src="https://picsum.photos/seed/user1/100/100" alt="User" />
          </div>
        </div>
      </div>
    </nav>
  );
}
