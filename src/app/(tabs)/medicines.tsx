import { router } from 'expo-router';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { Plus } from 'lucide-react-native';
import { useInventory } from '@/hooks/use-inventory';
import { InventoryState } from '@/components/inventory-state';
import { Button, MedicineCard, ui } from '@/components/medicine-ui';
import { colors } from '@/theme/tokens';

export default function MedicinesScreen() {
  const { items, loading, error, reload } = useInventory();
  return <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={[ui.content, { paddingBottom: 40 }]} refreshControl={<RefreshControl refreshing={loading} onRefresh={reload} tintColor={colors.primary} />}>
    <View style={ui.between}><View style={ui.gap}><Text style={ui.display}>Tủ thuốc</Text><Text style={ui.body}>{items.length} loại thuốc đang dùng</Text></View><Button label="+ Thêm thuốc" onPress={() => router.push('/add-medicine')} /></View>
    <InventoryState loading={loading && items.length === 0} error={error} empty={items.length === 0} onRetry={reload} />
    {items.map(medicine => <MedicineCard key={medicine.id} medicine={medicine} />)}
    <Button label="Thêm thuốc mới" soft icon={<Plus size={20} color={colors.primaryText} />} onPress={() => router.push('/add-medicine')} />
  </ScrollView>;
}
