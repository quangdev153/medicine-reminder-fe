import { apiRequest, invalidResponse } from '@/api/client';
import { photoToFormData } from '@/helpers/photo-form';
import type { DailyDoseSummary, MedicineDto, PhotoAttachment } from '@/types/medicine';

function medicineList(value: unknown): MedicineDto[] {
  if (!Array.isArray(value)) throw invalidResponse();
  return value.map(item => {
    if (!item || typeof item !== 'object') throw invalidResponse();
    const m = item as Record<string, unknown>;
    if (typeof m.id !== 'string' || !(typeof m.name === 'string' || m.name === null) || typeof m.quantity !== 'number' || !Number.isFinite(m.quantity) || typeof m.unit !== 'string' || typeof m.dose !== 'number' || !Number.isFinite(m.dose) || !(typeof m.photoUrl === 'string' || m.photoUrl === null)) throw invalidResponse();
    return m as unknown as MedicineDto;
  });
}
export async function getMedicines(signal?: AbortSignal) {
  return medicineList(await apiRequest('/api/medicines', { signal }));
}
export async function getDailySummary(date: string, signal?: AbortSignal): Promise<DailyDoseSummary[]> {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw invalidResponse();
  const value = await apiRequest(`/api/dose-logs/daily-summary?date=${encodeURIComponent(date)}`, { signal });
  if (!Array.isArray(value) || value.some(row => !row || typeof row !== 'object' || typeof row.medicineId !== 'string' || typeof row.takenCount !== 'number' || typeof row.totalPillsTaken !== 'number')) throw invalidResponse();
  return value as DailyDoseSummary[];
}
export async function extractMedicineName(photo: PhotoAttachment, signal?: AbortSignal): Promise<string | null> {
  const body = await photoToFormData(photo);
  const value = await apiRequest('/api/medicines/extract-name', { method: 'POST', body, signal, expectedStatus: 200 });
  if (!value || typeof value !== 'object' || !('suggestedName' in value) || !(typeof value.suggestedName === 'string' || value.suggestedName === null)) throw invalidResponse();
  return value.suggestedName;
}
export async function createMedicine(input: { name: string; quantity: number; unit: string; dose: number; photo?: PhotoAttachment }, signal?: AbortSignal): Promise<MedicineDto> {
  let value: unknown;
  if (input.photo) {
    const body = await photoToFormData(input.photo);
    body.append('name', input.name.trim()); body.append('quantity', String(input.quantity)); body.append('unit', input.unit); body.append('dose', String(input.dose));
    value = await apiRequest('/api/medicines', { method: 'POST', body, signal, expectedStatus: 201 });
  } else {
    value = await apiRequest('/api/medicines', { method: 'POST', json: { name: input.name.trim(), quantity: input.quantity, unit: input.unit, dose: input.dose }, signal, expectedStatus: 201 });
  }
  return medicineList([value])[0];
}
