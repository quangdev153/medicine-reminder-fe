import type { PhotoAttachment } from '@/types/medicine';
import { validatePhoto } from '@/helpers/photo-validation';

export async function photoToFormData(photo: PhotoAttachment): Promise<FormData> {
  validatePhoto(photo);
  const form = new FormData();
  if (photo.file) {
    validatePhoto({ mimeType: photo.file.type, size: photo.file.size });
    form.append('photo', photo.file, photo.name);
  } else if (photo.base64) {
    const response = await fetch(`data:${photo.mimeType};base64,${photo.base64}`);
    const blob = await response.blob();
    if (blob.size !== photo.size) throw new Error('Không thể đọc ảnh đã chọn.');
    form.append('photo', blob, photo.name);
  } else {
    // Native fetch accepts the RN URI/name/type file descriptor.
    form.append('photo', { uri: photo.uri, name: photo.name, type: photo.mimeType } as unknown as Blob);
  }
  return form;
}
