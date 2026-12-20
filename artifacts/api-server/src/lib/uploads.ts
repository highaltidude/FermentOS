import path from "path";

/**
 * The image types a brew photo may be, and the extension each is stored
 * under. The extension is chosen here, never taken from the uploaded file's
 * name: a file stored as .html or .svg would be served as a page on the
 * app's own origin (#277).
 */
const PHOTO_TYPES: Readonly<Record<string, string>> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/heic": ".heic",
  "image/heif": ".heif",
};

export const PHOTO_TYPE_MESSAGE = "Photos must be JPEG, PNG, WebP, GIF or HEIC";

/** The extension to store a photo of this MIME type under, or null when it isn't an accepted image. */
export function photoExtension(mimeType: string): string | null {
  return PHOTO_TYPES[mimeType.toLowerCase()] ?? null;
}

const PHOTO_EXTENSIONS = new Set([...Object.values(PHOTO_TYPES), ".jpeg"]);

/**
 * Headers for serving a stored upload. nosniff stops a browser guessing a
 * page out of an image; anything stored before the type check that isn't an
 * image is handed over as a download, so it can never render as a page.
 */
export function uploadHeaders(filePath: string): Record<string, string> {
  if (PHOTO_EXTENSIONS.has(path.extname(filePath).toLowerCase())) {
    return { "X-Content-Type-Options": "nosniff" };
  }
  return {
    "X-Content-Type-Options": "nosniff",
    "Content-Type": "application/octet-stream",
    "Content-Disposition": "attachment",
  };
}

/** Set uploadHeaders on a response before the file is sent. */
export function setUploadHeaders(res: { setHeader(name: string, value: string): unknown }, filePath: string): void {
  for (const [name, value] of Object.entries(uploadHeaders(filePath))) res.setHeader(name, value);
}
