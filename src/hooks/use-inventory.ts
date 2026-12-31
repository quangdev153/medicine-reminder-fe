import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { getDailySummary, getMedicines } from '@/api/medicines';
import { errorMessage } from '@/api/client';
import { medicineName } from '@/types/medicine';
import type { Medicine } from '@/data/demo-data';
import type { DailyDoseSummary } from '@/types/medicine';

const todayInVietNam = () => new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit',
}).format(new Date());

export function useInventory({ includeSummary = false }: { includeSummary?: boolean } = {}) {
  const [items, setItems] = useState<Medicine[]>([]);
  const [summary, setSummary] = useState<DailyDoseSummary[]>([]);
  const [loading, setLoading] = useState(false); const [error, setError] = useState('');
  const load = useCallback(async (signal?: AbortSignal) => {
    setLoading(true); setError('');
    try {
      const remote = await getMedicines(signal);
      if (signal?.aborted) return;
      setItems(remote.map(item => ({ id: item.id, name: medicineName(item.name), stock: item.quantity, dose: item.dose, unit: item.unit, photoUrl: item.photoUrl })));
      if (includeSummary) {
        const daily = await getDailySummary(todayInVietNam(), signal);
        if (!signal?.aborted) setSummary(daily);
      }
    } catch (cause) { if (!signal?.aborted) setError(errorMessage(cause)); }
    finally { if (!signal?.aborted) setLoading(false); }
  }, [includeSummary]);
  useFocusEffect(useCallback(() => { const controller = new AbortController(); void load(controller.signal); return () => controller.abort(); }, [load]));
  return { items, summary, loading, error, reload: () => void load() };
}
