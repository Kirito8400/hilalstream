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

export async function loader({ request, params }: LoaderFunctionArgs) {
  await requireAdminUser(request);
  const id = parseInt(params.id!, 10);
  const series = await prisma.series.findUnique({
    where: { id },
    include: {
      tags: { include: { tag: true } },
      cast: { include: { castMember: true } },
    },
  });
  if (!series) throw new Response("Series not found", { status: 404 });
  return json({ series });
}

export async function action({ request, params }: ActionFunctionArgs) {
  await requireAdminUser(request);
  const id = parseInt(params.id!, 10);
  const formData = await processFormData(request);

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
  const rating = String(formData.get("rating") ?? "TV-PG");
  const year = parseInt(String(formData.get("year") ?? currentYear), 10);
  const matchScore = parseInt(String(formData.get("matchScore") ?? "80"), 10);
  const trending = formData.get("trending") === "on";
  const published = formData.get("published") === "on";
  const tagsRaw = String(formData.get("tags") ?? "");
  const castRaw = String(formData.get("cast") ?? "");

  if (!title) return json({ error: "Title is required." }, { status: 400 });

  const tags = tagsRaw
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
  const castNames = castRaw
    .split(",")
    .map((c) => c.trim())
    .filter(Boolean);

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

  await prisma.seriesTag.deleteMany({ where: { seriesId: id } });
  await prisma.seriesCast.deleteMany({ where: { seriesId: id } });
  await prisma.series.update({
    where: { id },
    data: {
      title,
      description,
      thumbnailUrl,
      posterUrl,
      heroImageUrl,
      rating,
      year,
      matchScore,
      trending,
      published,
      tags: { create: tagRecords.map((t) => ({ tagId: t.id })) },
      cast: { create: castRecords.map((c) => ({ castMemberId: c.id })) },
    },
  });

  return redirect("/admin/series");
}

export default function AdminSeriesEdit() {
  const { series } = useLoaderData<typeof loader>();
  const actionData = useActionData<typeof action>();
  const tagNames = series.tags.map((t) => t.tag.name).join(", ");
  const castNames = series.cast.map((c) => c.castMember.name).join(", ");

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link
          to="/admin/series"
          className="text-slate-400 hover:text-white transition"
        >
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-white">Edit Series</h1>
          <p className="text-slate-400 text-sm mt-0.5">{series.title}</p>
        </div>
        <Link
          to={`/admin/series/${series.id}/seasons`}
          className="ml-auto text-sm text-amber-500 hover:text-amber-400 border border-amber-500/30 px-3 py-1.5 rounded-lg transition"
        >
          Manage Seasons →
        </Link>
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
            defaultValue={series.title}
          />
          <TextArea
            label="Description"
            name="description"
            required
            rows={4}
            defaultValue={series.description}
          />
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Rating"
              name="rating"
              defaultValue={series.rating}
              options={ratingOptions}
            />
            <Field
              label="Year"
              name="year"
              type="number"
              defaultValue={series.year}
            />
          </div>
          <Field
            label="Match Score (0–100)"
            name="matchScore"
            type="number"
            defaultValue={series.matchScore}
          />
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
              defaultValue={series.thumbnailUrl}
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
              defaultValue={series.posterUrl}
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
              defaultValue={series.heroImageUrl}
            />
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-5">
          <h2 className="font-semibold text-white border-b border-slate-800 pb-3">
            Cast & Tags
          </h2>
          <Field
            label="Tags"
            name="tags"
            defaultValue={tagNames}
            hint="Comma-separated"
          />
          <Field
            label="Cast"
            name="cast"
            defaultValue={castNames}
            hint="Comma-separated"
          />
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="font-semibold text-white border-b border-slate-800 pb-3">
            Visibility
          </h2>
          <Checkbox
            label="Published"
            name="published"
            defaultChecked={series.published}
          />
          <Checkbox
            label="Trending"
            name="trending"
            defaultChecked={series.trending}
          />
        </div>

        <div className="flex items-center justify-end gap-3 pb-4">
          <Link
            to="/admin/series"
            className="px-4 py-2 text-sm text-slate-400 hover:text-white transition"
          >
            Cancel
          </Link>
          <button
            type="submit"
            className="flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-black font-bold px-6 py-2.5 rounded-lg text-sm transition"
          >
            <Save size={16} />
            Save Changes
          </button>
        </div>
      </Form>
    </div>
  );
}
