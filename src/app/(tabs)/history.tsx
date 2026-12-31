import { useMemo, useState } from 'react';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { history, medicines } from '@/data/demo-data';
import { Badge, Screen, ui } from '@/components/medicine-ui';
import { colors, radius, shadows } from '@/theme/tokens';

const proof = require('@/assets/images/icon.png');
export default function HistoryScreen() {
  const [filter, setFilter] = useState('Tất cả');
  const filters = ['Tất cả', ...medicines.map(item => item.name)];
  const entries = useMemo(() => history.filter(entry => filter === 'Tất cả' || entry.name === filter), [filter]);
  return <Screen tabs><Text style={ui.display}>Lịch sử</Text>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>{filters.map(label => <Pressable accessibilityRole="button" accessibilityState={{ selected: filter === label }} key={label} onPress={() => setFilter(label)} style={[styles.filter, filter === label ? styles.activeFilter : styles.inactiveFilter]}><Text style={[ui.caption, { color: filter === label ? colors.surface : colors.secondary }]}>{label}</Text></Pressable>)}</ScrollView>
    <Text style={ui.small}>Hôm nay • 01/12/2026</Text>
    {entries.map(entry => <View key={entry.id} style={ui.card}><View style={ui.row}><Image source={proof} accessibilityLabel={`Ảnh xác nhận uống ${entry.name}`} style={styles.proof} /><View style={ui.grow}><Text style={ui.title}>{entry.name}</Text><Badge>Đã uống {entry.dose} viên</Badge></View><Text style={ui.caption}>{entry.time}</Text></View></View>)}
  </Screen>;
}
const styles = { filters: { gap: 8, paddingVertical: 4 }, filter: { minHeight: 40, borderRadius: radius.pill, paddingHorizontal: 16, paddingVertical: 10, justifyContent: 'center' as const }, activeFilter: { backgroundColor: colors.primaryDeep, ...shadows.primary }, inactiveFilter: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border }, proof: { width: 56, height: 56, borderRadius: 16, backgroundColor: colors.tealSoft } };
