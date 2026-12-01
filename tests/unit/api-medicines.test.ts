import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createMedicine, extractMedicineName, getDailySummary, getMedicines } from '@/api/medicines';
import { ApiError } from '@/api/client';
import type { PhotoAttachment } from '@/types/medicine';

const photo: PhotoAttachment = { uri: 'file:///photo.jpg', name: 'photo.jpg', mimeType: 'image/jpeg', size: 12 };
test('medicine APIs map null name/quantity, validate daily summary and send multipart forms', async () => {
  const oldFetch = globalThis.fetch, oldUrl = process.env.EXPO_PUBLIC_API_URL, oldKey = process.env.EXPO_PUBLIC_API_KEY;
  process.env.EXPO_PUBLIC_API_URL = 'https://example.invalid'; process.env.EXPO_PUBLIC_API_KEY = 'key';
  try {
    globalThis.fetch = async () => Response.json([{ id: 'm1', name: null, quantity: 8, unit: 'viên', dose: 2, photoUrl: null }]);
    const rows = await getMedicines(); assert.equal(rows[0].name, null); assert.equal(rows[0].quantity, 8);
    globalThis.fetch = async (url) => { assert.match(String(url), /date=2026-12-01/); return Response.json([{ medicineId: 'm1', takenCount: 2, totalPillsTaken: 4 }]); };
    assert.equal((await getDailySummary('2026-12-01'))[0].totalPillsTaken, 4);
    await assert.rejects(getDailySummary('01/12/2026'), ApiError);
    globalThis.fetch = async (_url, init) => { assert.equal(init?.method, 'POST'); assert.equal(new Headers(init?.headers).get('Content-Type'), null); assert.ok(init?.body instanceof FormData); return Response.json({ suggestedName: null }, { status: 200 }); };
    assert.equal(await extractMedicineName(photo), null);
    globalThis.fetch = async (_url, init) => { assert.ok(init?.body instanceof FormData); assert.equal(new Headers(init?.headers).get('Content-Type'), null); return Response.json({ id: 'm2', name: 'Test', quantity: 4, unit: 'viên', dose: 1, photoUrl: null }, { status: 201 }); };
    assert.equal((await createMedicine({ name: 'Test', quantity: 4, unit: 'viên', dose: 1, photo })).id, 'm2');
  } finally { globalThis.fetch = oldFetch; if(oldUrl===undefined)delete process.env.EXPO_PUBLIC_API_URL;else process.env.EXPO_PUBLIC_API_URL=oldUrl; if(oldKey===undefined)delete process.env.EXPO_PUBLIC_API_KEY;else process.env.EXPO_PUBLIC_API_KEY=oldKey; }
});
