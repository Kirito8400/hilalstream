import { Link, useLocation } from "@remix-run/react";
import {
  Home,
  Compass,
  Bookmark,
  FileText,
  Download,
  LogOut,
} from "lucide-react";

export default function Sidebar() {
  const location = useLocation();

  const navItems = [
    { icon: Home, path: "/" },
    { icon: Compass, path: "/discover" },
    { icon: Bookmark, path: "/bookmarks" },
    { icon: FileText, path: "/lists" },
    { icon: Download, path: "/downloads" },
  ];

  return (
    <div className="hidden md:flex fixed left-0 top-0 h-screen w-24 flex-col items-center py-10 z-50 bg-black/20 backdrop-blur-sm border-r border-white/5">
      {/* Top Logo / Toggle */}
      <div className="w-12 h-12 bg-[#E5A93D] rounded-[14px] flex items-center justify-center mb-16 cursor-pointer shadow-[0_0_20px_rgba(229,169,61,0.2)] hover:scale-105 transition-transform">
        <div className="flex gap-1.5 object-center justify-center">
          <div className="w-[3px] h-4 bg-black rounded-full shadow-inner" />
          <div className="w-[3px] h-4 bg-black rounded-full shadow-inner" />
        </div>
      </div>

      {/* Nav Icons */}
      <div className="flex flex-col gap-8 flex-1 w-full items-center">
        {navItems.map((item, i) => {
          const Icon = item.icon;
          // Simple active check
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={i}
              to={item.path}
              className="group relative w-full flex justify-center py-2"
            >
              <Icon
                size={22}
                strokeWidth={1.5}
                className={`transition-colors duration-300 ${
                  isActive
                    ? "text-[#E5A93D]"
                    : "text-neutral-500 group-hover:text-white"
                }`}
              />
              {isActive && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-[#E5A93D] rounded-r-full shadow-[0_0_10px_rgba(229,169,61,0.5)]" />
              )}
            </Link>
          );
        })}
      </div>

      {/* Bottom Icon */}
      <button className="text-neutral-500 hover:text-white transition-colors duration-300 mt-auto">
        <LogOut size={22} strokeWidth={1.5} />
      </button>
    </div>
  );
}
