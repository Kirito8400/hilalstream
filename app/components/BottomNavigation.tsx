import { Link, useLocation } from "@remix-run/react";
import { Home, Search, Film, User as UserIcon } from "lucide-react";
import { useRouteLoaderData } from "@remix-run/react";

interface BottomNavigationProps {
  onSearchClick: () => void;
}

export default function BottomNavigation({
  onSearchClick,
}: BottomNavigationProps) {
  const location = useLocation();
  const rootData = useRouteLoaderData<{ user: any }>("root");
  const user = rootData?.user;

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-black/80 backdrop-blur-xl border-t border-white/10 pb-[env(safe-area-inset-bottom)]">
      <div className="flex items-center justify-around px-2 py-3">
        <Link
          to="/"
          className={`flex flex-col items-center justify-center gap-1.5 min-w-[64px] min-h-[44px] p-2 transition-all duration-300 active:scale-95 active:opacity-70 ${
            isActive("/")
              ? "text-[#D4AF37]"
              : "text-neutral-500 hover:text-white"
          }`}
        >
          <Home size={22} strokeWidth={isActive("/") ? 2 : 1.5} />
          <span className="text-[9px] uppercase tracking-widest font-bold">
            Home
          </span>
        </Link>
        <button
          onClick={onSearchClick}
          className="flex flex-col items-center justify-center gap-1.5 min-w-[64px] min-h-[44px] p-2 text-neutral-500 hover:text-white transition-all duration-300 active:scale-95 active:opacity-70"
        >
          <Search size={22} strokeWidth={1.5} />
          <span className="text-[9px] uppercase tracking-widest font-bold">
            Search
          </span>
        </button>
        <Link
          to="/movies"
          className={`flex flex-col items-center justify-center gap-1.5 min-w-[64px] min-h-[44px] p-2 transition-all duration-300 active:scale-95 active:opacity-70 ${
            isActive("/movies")
              ? "text-[#D4AF37]"
              : "text-neutral-500 hover:text-white"
          }`}
        >
          <Film size={22} strokeWidth={isActive("/movies") ? 2 : 1.5} />
          <span className="text-[9px] uppercase tracking-widest font-bold">
            Movies
          </span>
        </Link>
        <Link
          to={user ? "/profile" : "/login"}
          className={`flex flex-col items-center justify-center gap-1.5 min-w-[64px] min-h-[44px] p-2 transition-all duration-300 active:scale-95 active:opacity-70 ${
            isActive("/profile")
              ? "text-[#D4AF37]"
              : "text-neutral-500 hover:text-white"
          }`}
        >
          <UserIcon size={22} strokeWidth={isActive("/profile") ? 2 : 1.5} />
          <span className="text-[9px] uppercase tracking-widest font-bold">
            {user ? "Profile" : "Login"}
          </span>
        </Link>
      </div>
    </div>
  );
}
