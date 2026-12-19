"use client";

export const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

export const MAX_IMAGE_UPLOAD_BYTES = 5 * 1024 * 1024;

export class UploadError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UploadError";
  }
}

export function validateImageFile(
  file: File,
  options: { maxBytes?: number } = {},
): string | undefined {
  const maxBytes = options.maxBytes ?? MAX_IMAGE_UPLOAD_BYTES;

  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
    return "Upload a JPG, PNG or WebP image.";
  }
  if (file.size > maxBytes) {
    return `That image is larger than ${Math.round(maxBytes / (1024 * 1024))} MB. Choose a smaller file.`;
  }
  return undefined;
}

type CloudinaryResponse = {
  secure_url?: string;
  url?: string;
  error?: { message?: string };
};

/**
 * Uploads an image to Cloudinary using an unsigned upload preset.
 * Requires NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME and
 * NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET in the client environment.
 */
export async function uploadImage(
  file: File,
  options: { maxBytes?: number } = {},
): Promise<string> {
  const fileError = validateImageFile(file, options);
  if (fileError) throw new UploadError(fileError);

  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim();
  const uploadPreset =
    process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET?.trim();

  if (!cloudName || !uploadPreset) {
    throw new UploadError(
      "Image uploads aren't configured yet. Add NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME and NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET.",
    );
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", uploadPreset);

  let response: Response;
  try {
    response = await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
      {
        method: "POST",
        body: formData,
      },
    );
  } catch {
    throw new UploadError(
      "We couldn't reach the image service. Check your connection and try again.",
    );
  }

  let payload: CloudinaryResponse | null = null;
  try {
    payload = (await response.json()) as CloudinaryResponse;
  } catch {
    payload = null;
  }

  if (!response.ok) {
    throw new UploadError(
      payload?.error?.message && payload.error.message.length <= 160
        ? payload.error.message
        : "We couldn't upload that image. Please try again.",
    );
  }

  const url = payload?.secure_url ?? payload?.url;
  if (!url) {
    throw new UploadError(
      "The image service didn't return a file URL. Please try again.",
    );
  }

  return url;
}
