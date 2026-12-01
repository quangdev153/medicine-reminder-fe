export interface MedicineDto {
  id: string;
  name: string | null;
  quantity: number;
  unit: string;
  dose: number;
  photoUrl: string | null;
}

// Verified against Backend DailyDoseSummary and daily-summary controller.
export interface DailyDoseSummary {
  medicineId: string;
  takenCount: number;
  totalPillsTaken: number;
}

export interface MedicineViewModel {
  id: string;
  name: string;
  stock: number;
  unit: string;
  dose: number;
  photoUrl?: string | null;
}

export interface PhotoAttachment {
  uri: string;
  name: string;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  size: number;
  file?: File;
  base64?: string;
}

export interface CreateMedicineInput {
  name: string;
  quantity: number;
  unit: string;
  dose: number;
  photo?: PhotoAttachment;
}

export const medicineName = (name: string | null) => name ?? 'Thuốc chưa đặt tên';
export const toMedicineView = (medicine: MedicineDto): MedicineViewModel => ({
  ...medicine, name: medicineName(medicine.name), stock: medicine.quantity,
});
