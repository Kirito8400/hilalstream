import {
  json,
  unstable_parseMultipartFormData,
  unstable_createMemoryUploadHandler,
} from "@remix-run/node";
import type { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import {
  useActionData,
  Form,
  useNavigation,
  useSubmit,
} from "@remix-run/react";
import { requireAdminUser } from "~/utils/session.server";
import { prisma } from "~/db.server";
import {
  Database,
  Download,
  Upload,
  CheckSquare,
  Square,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { useState } from "react";

export async function loader({ request }: LoaderFunctionArgs) {
  await requireAdminUser(request);
  return json({});
}

export async function action({ request }: ActionFunctionArgs) {
  await requireAdminUser(request);

  const uploadHandler = unstable_createMemoryUploadHandler({
    maxPartSize: 50_000_000, // 50MB limit
  });

  const formData = await unstable_parseMultipartFormData(
    request,
    uploadHandler,
  );

  const file = formData.get("file") as File;
  if (!file || !file.name) {
    return json({ error: "No file uploaded" }, { status: 400 });
  }

  const text = await file.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch (e) {
    return json({ error: "Invalid JSON format" }, { status: 400 });
  }

  try {
    // Basic import logic (Upserting to preserve IDs and avoid conflicts)

    // 1. Tags
    if (data.tags) {
      for (const t of data.tags) {
        await prisma.tag.upsert({
          where: { id: t.id },
          update: { name: t.name },
          create: { id: t.id, name: t.name },
        });
      }
    }

    // 2. Cast Members
    if (data.castMembers) {
      for (const c of data.castMembers) {
        await prisma.castMember.upsert({
          where: { id: c.id },
          update: { name: c.name },
          create: { id: c.id, name: c.name },
        });
      }
    }

    // 3. Movies
    if (data.movies) {
      for (const m of data.movies) {
        const {
          tags,
          cast,
          playlistItems,
          sectionItems,
          heroSlides,
          likes,
          watchlists,
          history,
          ...coreProps
        } = m;
        await prisma.movie.upsert({
          where: { id: m.id },
          update: { ...coreProps },
          create: { ...coreProps, id: m.id },
        });

        // Reconnect relations if they exist in the payload
        if (tags) {
          for (const mt of tags) {
            await prisma.movieTag.upsert({
              where: {
                movieId_tagId: { movieId: mt.movieId, tagId: mt.tagId },
              },
              update: {},
              create: { movieId: mt.movieId, tagId: mt.tagId },
            });
          }
        }
        if (cast) {
          for (const mc of cast) {
            await prisma.movieCast.upsert({
              where: {
                movieId_castMemberId: {
                  movieId: mc.movieId,
                  castMemberId: mc.castMemberId,
                },
              },
              update: {},
              create: { movieId: mc.movieId, castMemberId: mc.castMemberId },
            });
          }
        }
      }
    }

    // 4. Series
    if (data.series) {
      for (const s of data.series) {
        const {
          seasons,
          tags,
          cast,
          sectionItems,
          heroSlides,
          likes,
          watchlists,
          ...coreProps
        } = s;
        await prisma.series.upsert({
          where: { id: s.id },
          update: { ...coreProps },
          create: { ...coreProps, id: s.id },
        });

        if (tags) {
          for (const st of tags) {
            await prisma.seriesTag.upsert({
              where: {
                seriesId_tagId: { seriesId: st.seriesId, tagId: st.tagId },
              },
              update: {},
              create: { seriesId: st.seriesId, tagId: st.tagId },
            });
          }
        }
        if (cast) {
          for (const sc of cast) {
            await prisma.seriesCast.upsert({
              where: {
                seriesId_castMemberId: {
                  seriesId: sc.seriesId,
                  castMemberId: sc.castMemberId,
                },
              },
              update: {},
              create: { seriesId: sc.seriesId, castMemberId: sc.castMemberId },
            });
          }
        }
        if (seasons) {
          for (const season of seasons) {
            const { episodes, ...seasonCoreProps } = season;
            await prisma.season.upsert({
              where: { id: season.id },
              update: { ...seasonCoreProps },
              create: { ...seasonCoreProps, id: season.id },
            });

            if (episodes) {
              for (const ep of episodes) {
                const { playlistItems, sectionItems, history, ...epCoreProps } =
                  ep;
                await prisma.episode.upsert({
                  where: { id: ep.id },
                  update: { ...epCoreProps },
                  create: { ...epCoreProps, id: ep.id },
                });
              }
            }
          }
        }
      }
    }

    // 5. Playlists
    if (data.playlists) {
      for (const p of data.playlists) {
        const { items, ...coreProps } = p;
        await prisma.playlist.upsert({
          where: { id: p.id },
          update: { ...coreProps },
          create: { ...coreProps, id: p.id },
        });

        if (items) {
          for (const item of items) {
            await prisma.playlistItem.upsert({
              where: { id: item.id },
              update: {
                order: item.order,
                playlistId: item.playlistId,
                movieId: item.movieId,
                episodeId: item.episodeId,
              },
              create: {
                id: item.id,
                order: item.order,
                playlistId: item.playlistId,
                movieId: item.movieId,
                episodeId: item.episodeId,
              },
            });
          }
        }
      }
    }

    // 6. Sections
    if (data.sections) {
      for (const s of data.sections) {
        const { items, ...coreProps } = s;
        await prisma.section.upsert({
          where: { id: s.id },
          update: { ...coreProps },
          create: { ...coreProps, id: s.id },
        });

        if (items) {
          for (const item of items) {
            await prisma.sectionItem.upsert({
              where: { id: item.id },
              update: {
                order: item.order,
                sectionId: item.sectionId,
                movieId: item.movieId,
                seriesId: item.seriesId,
                episodeId: item.episodeId,
              },
              create: {
                id: item.id,
                order: item.order,
                sectionId: item.sectionId,
                movieId: item.movieId,
                seriesId: item.seriesId,
                episodeId: item.episodeId,
              },
            });
          }
        }
      }
    }

    // 7. Hero Slides
    if (data.heroSlides) {
      for (const h of data.heroSlides) {
        const { movie, series, ...coreProps } = h;
        await prisma.heroSlide.upsert({
          where: { id: h.id },
          update: { ...coreProps },
          create: { ...coreProps, id: h.id },
        });
      }
    }

    // Reset sequences purely on core tables to prevent "unique constraint ID violations" upon new manual insertions
    const tablesToResetSeq = [
      "Tag",
      "CastMember",
      "Movie",
      "Series",
      "Season",
      "Episode",
      "Playlist",
      "PlaylistItem",
      "Section",
      "SectionItem",
      "HeroSlide",
    ];
    for (const table of tablesToResetSeq) {
      await prisma.$executeRawUnsafe(`
          SELECT setval(
            '"${table}_id_seq"',
            COALESCE((SELECT MAX(id) FROM "${table}"), 1),
            max(id) IS NOT NULL
          ) FROM "${table}";
       `);
    }

    return json({
      success: true,
      message: "Data imported and synchronized successfully!",
    });
  } catch (error: any) {
    console.error("Import error:", error);
    return json(
      { error: "Failed to import correctly: " + error.message },
      { status: 500 },
    );
  }
}

const MODULES = [
  { id: "movies", label: "Movies (incl. Cast & Tags)" },
  { id: "series", label: "Series (incl. Seasons, Episodes, Cast & Tags)" },
  { id: "playlists", label: "Playlists & Items" },
  { id: "sections", label: "Homepage Sections & Items" },
  { id: "heroSlides", label: "Hero Slides" },
  { id: "tags", label: "Tags" },
  { id: "castMembers", label: "Cast Members" },
];

type ActionResponse = {
  error?: string;
  success?: boolean;
  message?: string;
};

export default function AdminDataManagement() {
  const actionData = useActionData<ActionResponse>();
  const navigation = useNavigation();
  const isImporting =
    navigation.state !== "idle" &&
    (navigation.formMethod === "post" || navigation.formMethod === "POST");

  const [selectedModules, setSelectedModules] = useState<string[]>(
    MODULES.map((m) => m.id),
  );
  const [fileSelected, setFileSelected] = useState(false);

  const toggleModule = (id: string) => {
    setSelectedModules((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id],
    );
  };

  const selectAll = () => setSelectedModules(MODULES.map((m) => m.id));
  const selectNone = () => setSelectedModules([]);

  const exportUrl = `/admin/data/export?modules=${selectedModules.join(",")}`;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-6 border-b border-white/5">
        <div>
          <h1 className="text-3xl font-serif font-light text-white tracking-tight flex items-center gap-3">
            <Database className="text-[#E5A93D]" size={28} strokeWidth={1.5} />
            Data <span className="text-[#E5A93D]">Management</span>
          </h1>
          <p className="text-[10px] text-neutral-500 uppercase tracking-[0.2em] mt-2 font-bold">
            Import and Export Platform Data via JSON
          </p>
        </div>
      </div>

      {actionData?.error && (
        <div className="bg-red-500/10 border border-red-500/50 rounded-2xl p-4 flex items-center gap-3">
          <AlertCircle className="text-red-500" size={20} />
          <p className="text-red-400 text-sm font-medium">{actionData.error}</p>
        </div>
      )}

      {actionData?.success && (
        <div className="bg-green-500/10 border border-green-500/50 rounded-2xl p-4 flex items-center gap-3">
          <CheckCircle2 className="text-green-500" size={20} />
          <p className="text-green-400 text-sm font-medium">
            {actionData.message}
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
        {/* Export Card */}
        <div className="bg-[#020617] border border-white/5 rounded-3xl p-8 relative overflow-hidden group flex flex-col">
          {/* <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity pointer-events-none">
            <Download size={120} />
          </div> */}
          <h2 className="text-xl font-bold text-white flex items-center gap-2 mb-6 shrink-0">
            Export <span className="text-[#E5A93D]">Data</span>
          </h2>

          <div className="space-y-4 mb-8 flex-1">
            <div className="flex items-center justify-between text-xs text-neutral-400 border-b border-white/5 pb-2">
              <span className="uppercase tracking-widest font-bold">
                Modules to Export
              </span>
              <div className="flex gap-4">
                <button
                  onClick={selectAll}
                  className="hover:text-white transition-colors"
                >
                  All
                </button>
                <button
                  onClick={selectNone}
                  className="hover:text-white transition-colors"
                >
                  None
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2">
              {MODULES.map((module) => {
                const isSelected = selectedModules.includes(module.id);
                return (
                  <button
                    key={module.id}
                    onClick={() => toggleModule(module.id)}
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors text-left"
                  >
                    {isSelected ? (
                      <CheckSquare
                        className="text-[#E5A93D] flex-shrink-0"
                        size={20}
                      />
                    ) : (
                      <Square
                        className="text-neutral-500 flex-shrink-0"
                        size={20}
                      />
                    )}
                    <span
                      className={`text-sm ${
                        isSelected
                          ? "text-white font-medium"
                          : "text-neutral-400"
                      }`}
                    >
                      {module.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <a
            href={exportUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`group flex items-center justify-center gap-2 w-full py-4 rounded-xl font-bold uppercase tracking-[0.1em] text-sm transition-all duration-300 ${
              selectedModules.length === 0
                ? "bg-white/5 text-neutral-600 pointer-events-none"
                : "bg-white/10 text-white hover:bg-[#E5A93D] hover:text-black"
            }`}
          >
            <Download size={18} />
            Download Backup
          </a>
        </div>

        {/* Import Card */}
        <div className="bg-[#020617] border border-white/5 rounded-3xl p-8 relative overflow-hidden group flex flex-col">
          {/* <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity pointer-events-none">
            <Upload size={120} />
          </div> */}
          <h2 className="text-xl font-bold text-white flex items-center gap-2 mb-6 shrink-0">
            Import <span className="text-[#E5A93D]">Data</span>
          </h2>

          <p className="text-sm text-neutral-400 mb-8 leading-relaxed shrink-0">
            Upload a{" "}
            <code className="text-[#E5A93D] bg-[#E5A93D]/10 px-1 py-0.5 rounded">
              .json
            </code>{" "}
            backup file generated by the Export tool. The system will safely
            sync the enclosed records matching their original IDs.
          </p>

          <Form
            method="post"
            encType="multipart/form-data"
            className="flex flex-col flex-1"
          >
            <div className="flex-1 mb-8">
              <label className="block w-full cursor-pointer focus-within:ring-2 focus-within:ring-[#E5A93D] rounded-2xl group/upload">
                <input
                  type="file"
                  name="file"
                  accept=".json,application/json"
                  className="sr-only"
                  onChange={(e) =>
                    setFileSelected((e.target.files?.length || 0) > 0)
                  }
                  required
                />
                <div
                  className={`border-2 border-dashed rounded-2xl p-10 flex flex-col items-center justify-center text-center transition-colors ${
                    fileSelected
                      ? "border-[#E5A93D] bg-[#E5A93D]/5"
                      : "border-white/10 group-hover/upload:border-white/30 bg-black/20"
                  }`}
                >
                  <Upload
                    size={32}
                    className={`mb-4 ${
                      fileSelected
                        ? "text-[#E5A93D]"
                        : "text-neutral-500 group-hover/upload:text-white transition-colors"
                    }`}
                  />
                  <span
                    className={`text-sm font-medium ${
                      fileSelected
                        ? "text-[#E5A93D]"
                        : "text-neutral-400 group-hover/upload:text-white transition-colors"
                    }`}
                  >
                    {fileSelected
                      ? "JSON File Selected"
                      : "Click to browse or drag file here"}
                  </span>
                  <span className="text-xs text-neutral-600 mt-2 uppercase tracking-widest font-bold">
                    Max Size: 50MB
                  </span>
                </div>
              </label>
            </div>

            <button
              type="submit"
              disabled={isImporting || !fileSelected}
              className={`mt-auto flex items-center justify-center gap-2 w-full py-4 rounded-xl font-bold uppercase tracking-[0.1em] text-sm transition-all duration-300 ${
                isImporting
                  ? "bg-white/5 text-neutral-600 pointer-events-none"
                  : !fileSelected
                  ? "bg-white/5 text-neutral-600"
                  : "bg-[#E5A93D] text-black hover:bg-white shadow-[0_0_20px_rgba(229,169,61,0.2)]"
              }`}
            >
              {isImporting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-black border-r-transparent"></div>
                  Importing...
                </>
              ) : (
                <>
                  <Upload size={18} />
                  {fileSelected ? "Import Data" : "Select File to Import"}
                </>
              )}
            </button>
          </Form>
        </div>
      </div>
    </div>
  );
}
