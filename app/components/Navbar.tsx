import { Link, useLocation, useRouteLoaderData } from "@remix-run/react";
import { Search, Bell } from "lucide-react";

interface NavbarProps {
  onSearchClick: () => void;
}

export default function Navbar({ onSearchClick }: NavbarProps) {
  const location = useLocation();
  const rootData = useRouteLoaderData<{ user: any }>("root");
  const user = rootData?.user;

  const links = [
    { name: "Movies", path: "/" }, // Set Movies as active for root path to match image
    { name: "Tv shows", path: "/series" },
    { name: "Series", path: "/series-list" },
    { name: "Animations", path: "/animations" },
  ];

  return (
    <nav className="absolute top-0 left-0 right-0 z-50 px-6 md:px-12 py-8 flex items-center justify-between font-sans pointer-events-none">
      <div className="flex items-center gap-16 pointer-events-auto">
        {/* Logo */}
        <Link
          to="/"
          className="text-xl font-bold tracking-tight text-[#E5A93D]"
        >
          HilalStream
        </Link>

        {/* Links */}
        <ul className="hidden lg:flex items-center gap-10 text-[13px] font-semibold tracking-wide text-neutral-300">
          {links.map((link) => {
            const isActive = location.pathname === link.path;
            return (
              <li key={link.name} className="relative group">
                <Link
                  to={link.path}
                  className={`hover:text-white transition-colors duration-300 ${
                    isActive ? "text-white" : ""
                  }`}
                >
                  {link.name}
                </Link>
                {isActive && (
                  <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[5px] border-r-[5px] border-b-[5px] border-transparent border-b-[#E5A93D] shadow-[0_2px_10px_rgba(229,169,61,0.5)]" />
                )}
                {/* Hover indicator */}
                <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[5px] border-r-[5px] border-b-[5px] border-transparent border-b-[#E5A93D] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </li>
            );
          })}
        </ul>
      </div>

      <div className="flex items-center gap-6 pointer-events-auto">
        <button
          onClick={onSearchClick}
          className="text-neutral-400 hover:text-white transition-colors outline-none cursor-pointer"
        >
          <Search size={18} strokeWidth={2.5} />
        </button>
        <button className="text-neutral-400 hover:text-white transition-colors outline-none relative cursor-pointer">
          <Bell size={18} strokeWidth={2.5} />
          {/* Notification Dot */}
          <span className="absolute top-0 right-0 w-2 h-2 bg-[#E5A93D] rounded-full border-[1.5px] border-black" />
        </button>
        <Link
          to="/profile"
          className="w-8 h-8 rounded-full bg-neutral-800 overflow-hidden border border-white/20 cursor-pointer hover:border-[#E5A93D] transition-colors"
        >
          <img
            src={
              user?.avatarUrl ||
              "https://ui-avatars.com/api/?name=User&background=random"
            }
            alt="User"
            className="w-full h-full object-cover"
          />
        </Link>
      </div>
    </nav>
  );
}
