export interface CompressedImageResult {
  file: File;
  originalBytes: number;
  compressedBytes: number;
  previewUrl: string;
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

async function loadImageSource(file: File): Promise<{
  width: number;
  height: number;
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
  cleanup: () => void;
}> {
  if (typeof createImageBitmap === "function") {
    const bitmap = await createImageBitmap(file);
    return {
      width: bitmap.width,
      height: bitmap.height,
      draw: (ctx, w, h) => ctx.drawImage(bitmap, 0, 0, w, h),
      cleanup: () => bitmap.close(),
    };
  }

  const objectUrl = URL.createObjectURL(file);
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = reject;
    el.src = objectUrl;
  });

  return {
    width: img.naturalWidth,
    height: img.naturalHeight,
    draw: (ctx, w, h) => ctx.drawImage(img, 0, 0, w, h),
    cleanup: () => URL.revokeObjectURL(objectUrl),
  };
}

/**
 * Compresses an uploaded image into lightweight KB size (default <= 180 KB)
 * while preserving high visual sharpness (high-quality WebP/JPEG scaling & smoothing).
 */
export async function compressImageToKB(
  file: File,
  options?: { targetMaxKB?: number; maxDimension?: number }
): Promise<CompressedImageResult> {
  const targetBytes = (options?.targetMaxKB ?? 180) * 1024;
  const maxDimStart = options?.maxDimension ?? 1400;

  if (!file.type.startsWith("image/")) {
    return {
      file,
      originalBytes: file.size,
      compressedBytes: file.size,
      previewUrl: "",
    };
  }

  const source = await loadImageSource(file);

  try {
    const dimensionSteps = [maxDimStart, 1150, 960];
    const qualitySteps = [0.9, 0.85, 0.8, 0.75, 0.7];
    const preferredMime = "image/webp";

    let bestBlob: Blob | null = null;

    for (const maxDim of dimensionSteps) {
      const ratio = Math.min(1, maxDim / Math.max(source.width, source.height));
      const targetW = Math.max(1, Math.round(source.width * ratio));
      const targetH = Math.max(1, Math.round(source.height * ratio));

      const canvas = document.createElement("canvas");
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext("2d");
      if (!ctx) break;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      source.draw(ctx, targetW, targetH);

      for (const q of qualitySteps) {
        let blob = await canvasToBlob(canvas, preferredMime, q);
        if (!blob || blob.type !== preferredMime) {
          blob = await canvasToBlob(canvas, "image/jpeg", q);
        }
        if (!blob) continue;

        if (!bestBlob || blob.size < bestBlob.size) {
          bestBlob = blob;
        }
        if (blob.size <= targetBytes) {
          const outExt = blob.type === "image/webp" ? "webp" : "jpg";
          const baseName = file.name.replace(/\.[^.]+$/, "") || "photo";
          const outFile = new File([blob], `${baseName}.${outExt}`, {
            type: blob.type,
          });
          return {
            file: outFile,
            originalBytes: file.size,
            compressedBytes: outFile.size,
            previewUrl: URL.createObjectURL(outFile),
          };
        }
      }
    }

    if (bestBlob && bestBlob.size < file.size) {
      const outExt = bestBlob.type === "image/webp" ? "webp" : "jpg";
      const baseName = file.name.replace(/\.[^.]+$/, "") || "photo";
      const outFile = new File([bestBlob], `${baseName}.${outExt}`, {
        type: bestBlob.type,
      });
      return {
        file: outFile,
        originalBytes: file.size,
        compressedBytes: outFile.size,
        previewUrl: URL.createObjectURL(outFile),
      };
    }

    return {
      file,
      originalBytes: file.size,
      compressedBytes: file.size,
      previewUrl: URL.createObjectURL(file),
    };
  } finally {
    source.cleanup();
  }
}

export function formatBytesKB(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
