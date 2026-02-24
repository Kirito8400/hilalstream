import {
  unstable_createFileUploadHandler,
  unstable_parseMultipartFormData,
  NodeOnDiskFile,
} from "@remix-run/node";
import path from "path";
import fs from "fs";

export const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

// Ensure the upload directory exists
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

export const standardFileUploadHandler = unstable_createFileUploadHandler({
  directory: UPLOAD_DIR,
  file: ({ filename }) => {
    // Generate a unique filename using timestamp and original name
    const ext = path.extname(filename);
    const base = path.basename(filename, ext).replace(/[^a-zA-Z0-9]/g, "-");
    return `${Date.now()}-${base}${ext}`;
  },
  maxPartSize: 5 * 1024 * 1024, // 5 MB limit
});

export async function processFormData(request: Request) {
  const formData = await unstable_parseMultipartFormData(
    request,
    standardFileUploadHandler,
  );

  return formData;
}

/**
 * Helper to extract file path from a form field if a file was uploaded.
 * Returns the public URL path (e.g., "/uploads/filename.jpg") or null.
 */
export function getUploadedFilePath(
  formData: FormData,
  fieldName: string,
): string | null {
  const file = formData.get(fieldName);
  if (file && file instanceof NodeOnDiskFile && file.size > 0) {
    return `/uploads/${file.name}`;
  }
  return null;
}
