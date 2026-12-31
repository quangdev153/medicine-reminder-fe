import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';
import type { PhotoAttachment } from '@/types/medicine';
import { inspectPhoto, PhotoInputError, validatePhoto } from '@/helpers/photo-validation';
export { PhotoInputError } from '@/helpers/photo-validation';

/** @ears .sdd/features/medicine-inventory-ui/SPEC.md#REQ-006 */
export async function pickMedicinePhoto(source: 'camera' | 'library'): Promise<PhotoAttachment | null> {
  if (source === 'camera') {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) throw new PhotoInputError('Cần cấp quyền camera để chụp ảnh. Bạn có thể chọn ảnh từ thư viện.');
  }
  const options: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 1, base64: true };
  const result = source === 'camera'
    ? await ImagePicker.launchCameraAsync(options)
    : await ImagePicker.launchImageLibraryAsync(options);
  if (result.canceled || !result.assets[0]) return null;
  const asset = result.assets[0];
  if (!asset.base64) throw new PhotoInputError('Không đọc được ảnh. Vui lòng chọn lại.');
  const inspected = inspectPhoto(asset.base64);
  const name = `medicine-photo.${inspected.mimeType === 'image/jpeg' ? 'jpg' : inspected.mimeType.slice(6)}`;
  return { uri: asset.uri, name, ...inspected, file: asset.file, base64: Platform.OS === 'web' && !asset.file ? asset.base64 : undefined };
}

export async function photoToFormData(photo: PhotoAttachment): Promise<FormData> {
  validatePhoto(photo);
  const form = new FormData();
  if (Platform.OS === 'web') {
    if (!photo.file) throw new PhotoInputError('Không đọc được tệp ảnh. Vui lòng chọn lại.');
    validatePhoto({ mimeType: photo.file.type, size: photo.file.size });
    form.append('photo', photo.file, photo.name);
  } else {
    form.append('photo', { uri: photo.uri, name: photo.name, type: photo.mimeType } as unknown as Blob);
  }
  return form;
}
