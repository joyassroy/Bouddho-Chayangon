import { writeFile, mkdir } from "fs/promises";
import path from "path";
import crypto from "crypto";

const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "application/pdf",
  "video/mp4",
  "video/webm",
]);

const MAX_BYTES = 25 * 1024 * 1024; // 25MB

export async function saveUploadedFile(file: File): Promise<{
  url: string;
  originalName: string;
  size: number;
  mimeType: string;
}> {
  if (!ALLOWED_MIME.has(file.type)) {
    throw new Error(
      `Unsupported file type (${file.type}). Allowed: JPG, PNG, WEBP, PDF, MP4, WEBM.`
    );
  }
  if (file.size > MAX_BYTES) {
    throw new Error("File exceeds the 25MB upload limit.");
  }

  const ext =
    path.extname(file.name).toLowerCase() ||
    (file.type === "application/pdf"
      ? ".pdf"
      : file.type.startsWith("video/")
        ? ".mp4"
        : ".jpg");

  const safeName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
  const uploadDir = path.join(process.cwd(), "public", "uploads");
  await mkdir(uploadDir, { recursive: true });

  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(uploadDir, safeName), buffer);

  return {
    url: `/uploads/${safeName}`,
    originalName: file.name,
    size: file.size,
    mimeType: file.type,
  };
}
