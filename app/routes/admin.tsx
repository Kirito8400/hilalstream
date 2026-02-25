import { json, redirect } from "@remix-run/node";
import type { LoaderFunctionArgs, ActionFunctionArgs } from "@remix-run/node";
import {
  Link,
  Outlet,
  NavLink,
  Form,
  useLoaderData,
  useLocation,
} from "@remix-run/react";
import { requireAdminUser, destroyAdminSession } from "~/utils/session.server";
import {
  LayoutDashboard,
  Film,
  Tv,
  ListVideo,
  LogOut,
  Menu,
  X,
  ChevronRight,
  LayoutTemplate,
  Image,
  Database,
} from "lucide-react";
import { useState } from "react";

export async function loader({ request }: LoaderFunctionArgs) {
  await requireAdminUser(request);
  return json({});
}

export async function action({ request }: ActionFunctionArgs) {
  return destroyAdminSession(request);
}

const navItems = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/movies", label: "Movies", icon: Film },
  { to: "/admin/series", label: "Series", icon: Tv },
  { to: "/admin/hero", label: "Hero Slides", icon: Image },
  { to: "/admin/sections", label: "Sections", icon: LayoutTemplate },
  { to: "/admin/playlists", label: "Playlists", icon: ListVideo },
  { to: "/admin/data", label: "Data Management", icon: Database },
];

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-black text-white flex selection:bg-[#D4AF37] selection:text-black font-sans">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full w-72 bg-[#020617] border-r border-white/5 z-50 flex flex-col transition-transform duration-500 ease-[cubic-bezier(0.19,1,0.22,1)]
          ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          } lg:translate-x-0 lg:static lg:z-auto shrink-0`}
      >
        {/* Logo */}
        <div className="px-8 py-8 border-b border-white/10 flex items-center justify-between">
          <div>
            <span className="text-2xl font-serif font-light text-white tracking-tight">
              Hilal<span className="text-[#E5A93D]">Admin</span>
            </span>
            <p className="text-[10px] text-neutral-500 uppercase tracking-[0.2em] mt-2 font-bold">
              Command Center
            </p>
          </div>
          <button
            className="lg:hidden text-neutral-400 hover:text-white transition-colors"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={24} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-8 space-y-2 overflow-y-auto w-full">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-4 px-5 py-3.5 rounded-2xl text-sm font-medium transition-all duration-300 group relative overflow-hidden ${
                  isActive ? "text-black" : "text-neutral-400 hover:text-white"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {/* Background Fill for Active/Hover State */}
                  <div
                    className={`absolute inset-0 transition-opacity duration-300 ease-in-out ${
                      isActive
                        ? "bg-[#E5A93D] opacity-100"
                        : "bg-white/5 opacity-0 group-hover:opacity-100"
                    }`}
                  />
                  <div className="relative z-10 flex items-center gap-4 w-full">
                    <Icon
                      size={18}
                      strokeWidth={isActive ? 2 : 1.5}
                      className={
                        isActive ? "text-black" : "group-hover:text-white"
                      }
                    />
                    <span className="tracking-wide">{label}</span>
                    {isActive && (
                      <ChevronRight size={14} className="ml-auto text-black" />
                    )}
                  </div>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-white/10">
          <Form method="post">
            <button
              type="submit"
              className="group relative flex w-full items-center justify-center gap-3 px-5 py-3.5 overflow-hidden transition-colors border border-white/10 hover:border-white/30 rounded-2xl"
            >
              <div className="absolute inset-0 bg-red-600/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
              <LogOut
                size={16}
                className="relative z-10 text-neutral-400 group-hover:text-red-500 transition-colors"
              />
              <span className="relative z-10 text-xs font-bold uppercase tracking-[0.15em] text-neutral-400 group-hover:text-red-500 transition-colors">
                Terminate Session
              </span>
            </button>
          </Form>
        </div>
      </aside>

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0 bg-[#020617]">
        {/* Top bar */}
        <header className="h-20 lg:h-24 bg-[#020617]/80 backdrop-blur-xl border-b border-white/5 flex items-center px-6 lg:px-12 gap-6 sticky top-0 z-10">
          <button
            className="lg:hidden text-neutral-400 hover:text-white transition-colors"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={24} />
          </button>

          <div className="hidden md:flex flex-col">
            <span className="text-[#E5A93D] text-[10px] uppercase tracking-[0.2em] font-bold">
              System Status Online
            </span>
            <span className="text-sm font-light text-neutral-400 mt-1 tracking-wide">
              Global Platform Controls
            </span>
          </div>

          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="ml-auto group flex items-center gap-2 border border-white/20 px-5 py-2.5 hover:border-white transition-colors duration-300 rounded-full"
          >
            <span className="text-xs uppercase tracking-[0.2em] font-bold text-neutral-300 group-hover:text-white transition-colors">
              Access Live Site
            </span>
            <ChevronRight
              size={14}
              className="text-neutral-500 group-hover:text-white transition-colors"
            />
          </a>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 p-6 lg:p-12 overflow-auto relative">
          {/* Subtle Background Glow */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-96 bg-[#E5A93D]/5 blur-[120px] pointer-events-none rounded-full" />

          <div className="relative z-10 max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
