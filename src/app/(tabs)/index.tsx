import { router } from 'expo-router';
import { useMemo } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { CalendarDays, Camera, Clock3, Pill } from 'lucide-react-native';
import { useInventory } from '@/hooks/use-inventory';
import { Badge, Button, MedicineCard, ui } from '@/components/medicine-ui';
import { InventoryState } from '@/components/inventory-state';
import { colors, radius } from '@/theme/tokens';

export default function OverviewScreen() {
  const { items, summary: daily, loading, error, reload } = useInventory({ includeSummary: true });
  const summary = useMemo(() => daily.reduce((total, row) => ({ takenCount: total.takenCount + row.takenCount, totalPillsTaken: total.totalPillsTaken + row.totalPillsTaken }), { takenCount: 0, totalPillsTaken: 0 }), [daily]);
  const dateLabel = new Intl.DateTimeFormat('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date());
  return <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={[ui.content, { paddingBottom: 40 }]} refreshControl={<RefreshControl refreshing={loading} onRefresh={reload} tintColor={colors.primary} />}>
    <View style={ui.row}><Text style={ui.display}>Hôm nay</Text><Badge>🌿 MediLog</Badge></View>
    <Button label="+ Thêm thuốc" onPress={() => router.push('/add-medicine')} />
    <Text style={ui.caption}>Không phải hướng dẫn điều trị</Text>
    <View style={styles.dateRow}><CalendarDays size={20} color={colors.primary} /><Text style={ui.label}>{dateLabel}</Text></View>
    <View style={ui.card}><View style={ui.between}><Text style={ui.title}>Đã ghi nhận hôm nay</Text><Badge>Hôm nay</Badge></View><View style={styles.stats}><View style={styles.stat}><View style={ui.row}><Clock3 size={18} color={colors.primary} /><Text style={ui.small}>Số lần uống</Text></View><Text style={styles.statNumber}>{summary.takenCount} <Text style={ui.small}>lần uống</Text></Text></View><View style={styles.stat}><View style={ui.row}><Pill size={18} color={colors.primary} /><Text style={ui.small}>Số viên</Text></View><Text style={styles.statNumber}>{summary.totalPillsTaken} <Text style={ui.small}>viên</Text></Text></View></View></View>
    <View style={ui.between}><Text style={ui.heading}>Chi tiết theo thuốc</Text><Text style={ui.small}>{items.length} loại thuốc</Text></View>
    <InventoryState loading={loading && items.length === 0} error={error} empty={items.length === 0} onRetry={reload} />
    {items.slice(0, 2).map(medicine => <MedicineCard key={medicine.id} medicine={medicine} overview taken={daily.find(row => row.medicineId === medicine.id)} />)}
    <Button label="Ghi nhận uống thuốc" icon={<Camera size={20} color={colors.surface} />} onPress={() => router.push('/log-dose')} />
  </ScrollView>;
}
const styles = { dateRow: { backgroundColor: colors.surface, borderRadius: radius.pill, padding: 14, minHeight: 52, flexDirection: 'row' as const, gap: 12, alignItems: 'center' as const }, stats: { flexDirection: 'row' as const, gap: 12 }, stat: { flex: 1, backgroundColor: colors.tealSoft, borderRadius: radius.md, padding: 16, gap: 8 } as const, statNumber: { fontSize: 28, fontWeight: '600' as const, color: colors.text } };
