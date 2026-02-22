```markdown
# Proposed Phases

### Phase 1 — Database Foundation

- Install Prisma 5 + SQLite
- Design the full schema: `Movie`, `Series`, `Season`, `Episode`, `Playlist`, `PlaylistItem`, `Tag`, `Cast`
- Run migrations, set up the Prisma client

### Phase 2 — Admin Dashboard (Shell + Auth)

- Create `/admin` layout with sidebar navigation
- Basic admin auth guard (simple password session for now)
- Dashboard homepage with stats (total movies, series, episodes, etc.)

### Phase 3 — Content Management (Movies & Series)

- `/admin/movies` — List, create, edit, delete movies
- `/admin/series` — List, create, edit, delete series
- Full forms with all fields (title, description, thumbnail URL, tags, cast, rating, year, etc.)

### Phase 4 — Seasons & Episodes

- `/admin/series/:id/seasons` — Manage seasons within a series
- `/admin/series/:id/seasons/:seasonId/episodes` — Manage episodes (title, description, duration, thumbnail, video URL)

### Phase 5 — Playlists

- `/admin/playlists` — Create/manage playlists
- Add/remove movies or episodes to a playlist
- Drag-to-reorder playlist items

### Phase 6 — Connect Frontend to Database

- Replace `catalog.server.ts` mock data with real Prisma queries
- Home page, series page, search all pull from SQLite

**My recommendation:** Start with Phase 1 + 2 + 3 together (the foundation, shell, and core content management) — that gives you a fully usable admin to start entering data. Then continue with 4, 5, 6 sequentially.

Shall I start with Phase 1 now?
```

Admin login: http://localhost:5173/admin/login

Username: admin
Password: hilalstream_admin_2024
