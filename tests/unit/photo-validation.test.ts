import { test } from 'node:test';
import assert from 'node:assert/strict';
import { inspectPhoto, validatePhoto, MAX_PHOTO_SIZE } from '@/helpers/photo-validation';
import { medicineName, toMedicineView } from '@/types/medicine';

test('photo validation enforces MIME, maximum size and actual file signature', () => {
  for (const mimeType of ['image/jpeg', 'image/png', 'image/webp']) assert.doesNotThrow(() => validatePhoto({ mimeType, size: MAX_PHOTO_SIZE }));
  assert.throws(() => validatePhoto({ mimeType: 'image/heic', size: 10 }));
  assert.throws(() => validatePhoto({ mimeType: 'image/jpeg', size: MAX_PHOTO_SIZE + 1 }));
  assert.throws(() => validatePhoto({ mimeType: 'image/jpeg', size: null }));
  assert.throws(() => inspectPhoto(Buffer.from('not an image').toString('base64')));
  const png = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 0]);
  assert.equal(inspectPhoto(png.toString('base64')).mimeType, 'image/png');
  assert.equal(inspectPhoto(png.toString('base64')).size, png.length);
});

test('medicine presenter preserves API quantity and null-name fallback', () => {
  assert.equal(medicineName(null), 'Thuốc chưa đặt tên');
  const dto = { id: 'id-1', name: null, quantity: 8, unit: 'viên', dose: 2, photoUrl: null };
  const view = toMedicineView(dto);
  assert.equal(view.name, 'Thuốc chưa đặt tên'); assert.equal(view.stock, 8); assert.equal(dto.name, null);
});
