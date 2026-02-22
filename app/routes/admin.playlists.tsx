import { Outlet } from "@remix-run/react";

// Layout wrapper for /admin/playlists/* routes
export default function AdminPlaylistsLayout() {
  return <Outlet />;
}
