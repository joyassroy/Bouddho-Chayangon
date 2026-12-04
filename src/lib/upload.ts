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

interface CloudinaryCreds {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
}

function getCloudinaryCreds(): CloudinaryCreds | null {
  const url = process.env.CLOUDINARY_URL?.trim();
  if (url && url.startsWith("cloudinary://")) {
    try {
      const parsed = new URL(url);
      if (parsed.hostname && parsed.username && parsed.password) {
        return {
          cloudName: parsed.hostname,
          apiKey: decodeURIComponent(parsed.username),
          apiSecret: decodeURIComponent(parsed.password),
        };
      }
    } catch {
      // fall through to individual vars
    }
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  if (cloudName && apiKey && apiSecret) {
    return { cloudName, apiKey, apiSecret };
  }
  return null;
}

async function uploadToCloudinary(
  file: File,
  buffer: Buffer,
  creds: CloudinaryCreds
): Promise<{ url: string; size: number }> {
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = "bouddho-chayangon";
  const signPayload = `folder=${folder}&timestamp=${timestamp}${creds.apiSecret}`;
  const signature = crypto
    .createHash("sha1")
    .update(signPayload)
    .digest("hex");

  const form = new FormData();
  const blob = new Blob([new Uint8Array(buffer)], { type: file.type });
  form.append("file", blob, file.name);
  form.append("api_key", creds.apiKey);
  form.append("timestamp", String(timestamp));
  form.append("folder", folder);
  form.append("signature", signature);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${creds.cloudName}/auto/upload`,
    {
      method: "POST",
      body: form,
    }
  );

  const data = await res.json();
  if (!res.ok || !data.secure_url) {
    throw new Error(data?.error?.message || "Cloudinary upload failed.");
  }

  return {
    url: String(data.secure_url),
    size: typeof data.bytes === "number" ? data.bytes : file.size,
  };
}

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

  const buffer = Buffer.from(await file.arrayBuffer());

  // 1. Prefer Cloudinary when configured (works reliably on Vercel & local)
  const cloudCreds = getCloudinaryCreds();
  if (cloudCreds) {
    const uploaded = await uploadToCloudinary(file, buffer, cloudCreds);
    return {
      url: uploaded.url,
      originalName: file.name,
      size: uploaded.size,
      mimeType: file.type,
    };
  }

  // 2. Local disk fallback for development when Cloudinary isn't set
  const ext =
    path.extname(file.name).toLowerCase() ||
    (file.type === "application/pdf"
      ? ".pdf"
      : file.type.startsWith("video/")
        ? ".mp4"
        : ".jpg");

  const safeName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;

  try {
    if (process.env.VERCEL === "1") {
      throw new Error("EROFS");
    }
    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadDir, { recursive: true });
    await writeFile(path.join(uploadDir, safeName), buffer);

    return {
      url: `/uploads/${safeName}`,
      originalName: file.name,
      size: file.size,
      mimeType: file.type,
    };
  } catch {
    if (file.size <= 500 * 1024) {
      const dataUrl = `data:${file.type};base64,${buffer.toString("base64")}`;
      return {
        url: dataUrl,
        originalName: file.name,
        size: file.size,
        mimeType: file.type,
      };
    }
    throw new Error(
      "Cloudinary is not configured and server filesystem is read-only."
    );
  }
}
