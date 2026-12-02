export const MAX_TEXT_LENGTH = 5000;

/** Mirrors the default MAX_UPLOAD_BYTES of the service. The server stays the authority. */
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export const ACCEPTED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/bmp'] as const;

export function validateImage(file: File): string | null {
  if (!(ACCEPTED_IMAGE_TYPES as readonly string[]).includes(file.type)) {
    return 'Use a PNG, JPEG, WEBP or BMP image.';
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return `The image must not exceed ${MAX_IMAGE_BYTES / (1024 * 1024)} MB.`;
  }
  return null;
}