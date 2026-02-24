import { json, redirect } from "@remix-run/node";
import type { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { useLoaderData, useActionData, Form, Link } from "@remix-run/react";
import { requireAdminUser } from "~/utils/session.server";
import { prisma } from "~/db.server";
import {
  Field,
  TextArea,
  Select,
  Checkbox,
  FileInput,
  ratingOptions,
  currentYear,
} from "~/components/admin/FormFields";
import { ArrowLeft, Save } from "lucide-react";
import { processFormData, getUploadedFilePath } from "~/utils/upload.server";

// ── Helpers ────────────────────────────────────────────────────────────────────

async function upsertTagsAndCast(
  tags: string[],
  castNames: string[],
): Promise<{ tagIds: number[]; castIds: number[] }> {
  const tagRecords = await Promise.all(
    tags.map((name) =>
      prisma.tag.upsert({ where: { name }, create: { name }, update: {} }),
    ),
  );
  const castRecords = await Promise.all(
    castNames.map((name) =>
      prisma.castMember.upsert({
        where: { name },
        create: { name },
        update: {},
      }),
    ),
  );
  return {
    tagIds: tagRecords.map((t) => t.id),
    castIds: castRecords.map((c) => c.id),
  };
}

async function parseAndSaveMovie(formData: FormData, movieId?: number) {
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();

  // Try to get uploaded file first, otherwise fallback to URL input
  const thumbnailFile = getUploadedFilePath(formData, "thumbnailFile");
  const posterFile = getUploadedFilePath(formData, "posterFile");
  const heroImageFile = getUploadedFilePath(formData, "heroImageFile");

  const thumbnailUrl =
    thumbnailFile || String(formData.get("thumbnailUrl") ?? "");
  const posterUrl = posterFile || String(formData.get("posterUrl") ?? "");
  const heroImageUrl =
    heroImageFile || String(formData.get("heroImageUrl") ?? "");
  const videoUrl = String(formData.get("videoUrl") ?? "");
  const rating = String(formData.get("rating") ?? "TV-PG");
  const year = parseInt(String(formData.get("year") ?? currentYear), 10);
  const duration = String(formData.get("duration") ?? "2h");
  const matchScore = parseInt(String(formData.get("matchScore") ?? "80"), 10);
  const trending = formData.get("trending") === "on";
  const published = formData.get("published") === "on";
  const tagsRaw = String(formData.get("tags") ?? "");
  const castRaw = String(formData.get("cast") ?? "");

  if (!title) return { error: "Title is required." };

  const tags = tagsRaw
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
  const castNames = castRaw
    .split(",")
    .map((c) => c.trim())
    .filter(Boolean);
  const { tagIds, castIds } = await upsertTagsAndCast(tags, castNames);

  if (movieId) {
    // Delete existing relations first
    await prisma.movieTag.deleteMany({ where: { movieId } });
    await prisma.movieCast.deleteMany({ where: { movieId } });
    await prisma.movie.update({
      where: { id: movieId },
      data: {
        title,
        description,
        thumbnailUrl,
        posterUrl,
        heroImageUrl,
        videoUrl,
        rating,
        year,
        duration,
        matchScore,
        trending,
        published,
        tags: { create: tagIds.map((tagId) => ({ tagId })) },
        cast: { create: castIds.map((castMemberId) => ({ castMemberId })) },
      },
    });
  } else {
    await prisma.movie.create({
      data: {
        title,
        description,
        thumbnailUrl,
        posterUrl,
        heroImageUrl,
        videoUrl,
        rating,
        year,
        duration,
        matchScore,
        trending,
        published,
        tags: { create: tagIds.map((tagId) => ({ tagId })) },
        cast: { create: castIds.map((castMemberId) => ({ castMemberId })) },
      },
    });
  }
  return { error: null };
}

// ── New Movie ─────────────────────────────────────────────────────────────────

export async function loader({ request }: LoaderFunctionArgs) {
  await requireAdminUser(request);
  return json({});
}

export async function action({ request }: ActionFunctionArgs) {
  await requireAdminUser(request);
  const formData = await processFormData(request);
  const result = await parseAndSaveMovie(formData);
  if (result.error) return json({ error: result.error }, { status: 400 });
  return redirect("/admin/movies");
}

export default function AdminMovieNew() {
  const actionData = useActionData<typeof action>();

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link
          to="/admin/movies"
          className="text-slate-400 hover:text-white transition"
        >
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-white">Add New Movie</h1>
          <p className="text-slate-400 text-sm mt-0.5">
            Fill in the details to add a new movie.
          </p>
        </div>
      </div>

      {actionData?.error && (
        <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 px-4 py-3 rounded-lg text-sm">
          {actionData.error}
        </div>
      )}

      <Form method="post" className="space-y-6" encType="multipart/form-data">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-5">
          <h2 className="font-semibold text-white border-b border-slate-800 pb-3">
            Basic Info
          </h2>
          <Field
            label="Title"
            name="title"
            required
            placeholder="e.g. Desert Falcon"
          />
          <TextArea
            label="Description"
            name="description"
            required
            rows={4}
            placeholder="Brief synopsis..."
          />
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Rating"
              name="rating"
              defaultValue="TV-14"
              options={ratingOptions}
            />
            <Field
              label="Year"
              name="year"
              type="number"
              defaultValue={currentYear}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field
              label="Duration"
              name="duration"
              placeholder="e.g. 1h 45m"
              defaultValue="2h"
            />
            <Field
              label="Match Score (0–100)"
              name="matchScore"
              type="number"
              defaultValue={80}
            />
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-5">
          <h2 className="font-semibold text-white border-b border-slate-800 pb-3">
            Media URLs & Uploads
          </h2>
          <div className="space-y-3">
            <FileInput
              label="Upload Thumbnail"
              name="thumbnailFile"
              accept="image/*"
              hint="16:9 ratio (600×340px recommended). Overrides URL below if selected."
            />
            <Field
              label="Or enter Thumbnail URL"
              name="thumbnailUrl"
              placeholder="https://..."
            />
          </div>
          <div className="space-y-3">
            <FileInput
              label="Upload Poster"
              name="posterFile"
              accept="image/*"
              hint="Vertical poster (300×450px recommended). Overrides URL below if selected."
            />
            <Field
              label="Or enter Poster URL"
              name="posterUrl"
              placeholder="https://..."
            />
          </div>
          <div className="space-y-3">
            <FileInput
              label="Upload Hero Image"
              name="heroImageFile"
              accept="image/*"
              hint="Wide banner (1920×1080px recommended). Overrides URL below if selected."
            />
            <Field
              label="Or enter Hero Image URL"
              name="heroImageUrl"
              placeholder="https://..."
            />
          </div>
          <Field
            label="Video URL"
            name="videoUrl"
            placeholder="https://mega.nz/..."
            hint="MEGA share link or direct video URL"
          />
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-5">
          <h2 className="font-semibold text-white border-b border-slate-800 pb-3">
            Cast & Tags
          </h2>
          <Field
            label="Tags"
            name="tags"
            placeholder="Action, Thriller, Historical"
            hint="Comma-separated list of genre tags"
          />
          <Field
            label="Cast"
            name="cast"
            placeholder="Ahmed Ali, Sara Khan"
            hint="Comma-separated list of cast members"
          />
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="font-semibold text-white border-b border-slate-800 pb-3">
            Visibility
          </h2>
          <Checkbox
            label="Published"
            name="published"
            hint="Show this movie on the public site"
          />
          <Checkbox
            label="Trending"
            name="trending"
            hint="Feature in the Trending section"
          />
        </div>

        <div className="flex items-center justify-end gap-3 pb-4">
          <Link
            to="/admin/movies"
            className="px-4 py-2 text-sm text-slate-400 hover:text-white transition"
          >
            Cancel
          </Link>
          <button
            type="submit"
            className="flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-black font-bold px-6 py-2.5 rounded-lg text-sm transition"
          >
            <Save size={16} />
            Save Movie
          </button>
        </div>
      </Form>
    </div>
  );
}
