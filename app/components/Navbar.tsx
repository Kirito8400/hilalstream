import { useState, useEffect } from "react";
import { Link, useRouteLoaderData } from "@remix-run/react";
import { Search, Bell, User as UserIcon } from "lucide-react";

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
        {/* Search Trigger */}
        <button
          onClick={onSearchClick}
          className="flex items-center gap-2 bg-slate-800/60 hover:bg-slate-700/80 px-4 py-1.5 rounded-full border border-slate-600 hover:border-amber-500/50 transition-all group"
        >
          <Search
            size={16}
            className="text-slate-300 group-hover:text-amber-500 transition-colors"
          />
          <span className="text-xs font-semibold text-gray-300 group-hover:text-white hidden md:inline">
            Search
          </span>
        </button>

        {user ? (
          <>
            <button className="hover:text-amber-500 transition hidden md:block">
              <Bell size={20} />
            </button>
            <Link
              to="/profile"
              className="flex items-center gap-2 cursor-pointer group relative"
            >
              <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center border border-transparent group-hover:border-amber-500 transition text-slate-300 group-hover:text-amber-500">
                <UserIcon size={18} />
              </div>
              <span className="text-sm font-medium hidden md:block">
                {user.name.split(" ")[0]}
              </span>
            </Link>
          </>
        ) : (
          <Link
            to="/login"
            className="bg-amber-500 hover:bg-amber-600 text-black px-4 py-1.5 rounded-full text-sm font-bold transition shadow-[0_0_10px_rgba(251,191,36,0.3)]"
          >
            Sign In
          </Link>
        )}
      </div>
    </nav>
  );
}
