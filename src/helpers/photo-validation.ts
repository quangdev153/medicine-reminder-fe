import type { PhotoAttachment } from '@/types/medicine';

export const MAX_PHOTO_SIZE = 5 * 1024 * 1024;
export class PhotoInputError extends Error {}
const allowed = new Set(['image/jpeg', 'image/png', 'image/webp']);

export function validatePhoto(photo: { mimeType?: string | null; size?: number | null }): asserts photo is { mimeType: PhotoAttachment['mimeType']; size: number } {
  if (!photo.mimeType || !allowed.has(photo.mimeType)) throw new PhotoInputError('Chỉ chấp nhận ảnh JPEG, PNG hoặc WebP.');
  if (!photo.size || !Number.isFinite(photo.size) || photo.size < 0 || photo.size > MAX_PHOTO_SIZE) {
    throw new PhotoInputError('Không xác minh được ảnh hoặc ảnh vượt quá 5 MB. Vui lòng chọn ảnh khác.');
  }
}

/** Check the selected bytes, rather than trusting a renamed extension. */
export function inspectPhoto(base64: string): { mimeType: PhotoAttachment['mimeType']; size: number } {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const bytes: number[] = [];
  for (let i = 0; i < Math.min(base64.length, 16); i += 4) {
    const value = [0, 1, 2, 3].reduce((n, j) => (n << 6) | Math.max(0, alphabet.indexOf(base64[i + j])), 0);
    bytes.push((value >> 16) & 255, (value >> 8) & 255, value & 255);
  }
  const text = String.fromCharCode(...bytes);
  let mimeType: PhotoAttachment['mimeType'];
  if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) mimeType = 'image/jpeg';
  else if (bytes.slice(0, 8).join(',') === '137,80,78,71,13,10,26,10') mimeType = 'image/png';
  else if (text.startsWith('RIFF') && text.slice(8, 12) === 'WEBP') mimeType = 'image/webp';
  else throw new PhotoInputError('Chỉ chấp nhận ảnh JPEG, PNG hoặc WebP.');
  const padding = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0;
  const result = { mimeType, size: base64.length * 3 / 4 - padding };
  validatePhoto(result);
  return result;
}
