export type Medicine = { id: string; name: string; stock: number; dose: number; unit: string; photoUrl?: string | null };
export const medicines: Medicine[] = [
  { id: 'paracetamol', name: 'Paracetamol 500mg', stock: 8, dose: 2, unit: 'viên', photoUrl: null },
  { id: 'vitamin-c', name: 'Vitamin C', stock: 15, dose: 1, unit: 'viên', photoUrl: null },
  { id: 'amoxicillin', name: 'Amoxicillin 500mg', stock: 2, dose: 2, unit: 'viên', photoUrl: null },
];
export const history = [
  { id: '1', medicineId: 'paracetamol', name: 'Paracetamol 500mg', dose: 2, time: '08:00' },
  { id: '2', medicineId: 'vitamin-c', name: 'Vitamin C', dose: 1, time: '08:05' },
  { id: '3', medicineId: 'paracetamol', name: 'Paracetamol 500mg', dose: 2, time: '12:30' },
];
export const demoDate = '01/12/2026';
