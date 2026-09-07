import sharp from "sharp";
import { listingPdfTokens } from "@/lib/listing-pdf/listing-pdf-tokens";

const FETCH_TIMEOUT_MS = 20_000;

export type ListingPdfPhotoSource = {
  src: { data: Buffer; format: "jpg" };
};

export type ListingPdfPhotoPreset = "full" | "adminCatalog";

type PhotoRenderOptions = {
  width: number;
  height: number;
  quality: number;
};

const PHOTO_PRESETS: Record<ListingPdfPhotoPreset, PhotoRenderOptions> = {
  /** 2× gallery frame (`aspect-[16/10]`) for sharp output on retina screens. */
  full: {
    width: listingPdfTokens.photoWidth * 2,
    height: listingPdfTokens.photoHeight * 2,
    quality: 82,
  },
  /** Small, lossy thumbnails for the admin multi-listing catalog PDF. */
  adminCatalog: {
    width: 180,
    height: 112,
    quality: 55,
  },
};

/**
 * Fetch listing photos and normalize to JPEG for @react-pdf/renderer (JPG/PNG only;
 * WebP/HEIC from Vercel Blob are converted with sharp).
 */
export async function resolveListingPdfPhotos(
  urls: string[],
  preset: ListingPdfPhotoPreset = "full",
): Promise<ListingPdfPhotoSource[]> {
  const options = PHOTO_PRESETS[preset];
  const results = await Promise.all(
    urls.map((url) => preparePhotoForPdf(url, options)),
  );
  return results.filter((r): r is ListingPdfPhotoSource => r !== null);
}

/** Light thumbnails for admin catalog export (all photos, minimal weight). */
export function resolveAdminCatalogListingPhotos(
  urls: string[],
): Promise<ListingPdfPhotoSource[]> {
  return resolveListingPdfPhotos(urls, "adminCatalog");
}

async function preparePhotoForPdf(
  url: string,
  options: PhotoRenderOptions,
): Promise<ListingPdfPhotoSource | null> {
  const trimmed = url.trim();
  if (!trimmed) return null;

  try {
    const res = await fetch(trimmed, {
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });
    if (!res.ok) return null;

    const input = Buffer.from(await res.arrayBuffer());
    if (input.length === 0) return null;

    const data = await sharp(input)
      .rotate()
      .resize(options.width, options.height, {
        fit: "cover",
        position: "centre",
      })
      .jpeg({ quality: options.quality, mozjpeg: true })
      .toBuffer();

    if (data.length === 0) return null;

    return { src: { data, format: "jpg" } };
  } catch (err) {
    console.warn("[listing-pdf] photo prepare failed", trimmed, err);
    return null;
  }
}
