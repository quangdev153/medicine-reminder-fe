import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Check, ChevronDown, Lock, Clock3 } from 'lucide-react-native';
import { medicines } from '@/data/demo-data';
import { BackHeader, Badge, Button, Field, Screen, ui } from '@/components/medicine-ui';
import { PhotoInput } from '@/components/photo-input';
import { colors, radius } from '@/theme/tokens';

export default function LogDoseScreen() {
  const { medicineId } = useLocalSearchParams<{ medicineId?: string }>();
  const [selectedId, setSelectedId] = useState(medicines.find(item => item.id === medicineId)?.id ?? medicines[0].id);
  const medicine = medicines.find(item => item.id === selectedId)!;
  const [expanded, setExpanded] = useState(false);
  const [editingTime, setEditingTime] = useState(false);
  const [time, setTime] = useState('08:00');
  const [image, setImage] = useState<string>();
  const [message, setMessage] = useState('');
  function confirm() {
    if (!image) { setMessage('Vui lòng chụp hoặc chọn ảnh xác nhận trước khi tiếp tục.'); return; }
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) { setMessage('Nhập thời gian hợp lệ theo định dạng HH:mm.'); return; }
    setMessage('Đã kiểm tra ảnh xác nhận. Đây là bản demo: chưa lưu bản ghi hoặc trừ tồn kho.');
  }
  return <Screen footer={<><Text accessibilityLiveRegion="polite" style={ui.small}>{message}</Text><Button label="Xác nhận đã uống" icon={<Check size={20} color={colors.surface} />} onPress={confirm} /><Text style={[ui.caption, { textAlign: 'center' }]}>Bản demo • không lưu dữ liệu. Bản ghi thật sẽ không có nút sửa/xóa.</Text></>}>
    <BackHeader title="Ghi nhận uống thuốc" />
    <View style={ui.card}>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded }} accessibilityLabel="Chọn thuốc" onPress={() => setExpanded(value => !value)} style={ui.row}><View style={ui.grow}><Text style={ui.title}>{medicine.name}</Text><Text style={ui.body}>Còn lại: {medicine.stock} {medicine.unit}</Text></View><ChevronDown size={24} color={colors.secondary} /></Pressable>
      {expanded && medicines.map(item => <Button key={item.id} soft label={item.name} onPress={() => { setSelectedId(item.id); setExpanded(false); setMessage(''); }} />)}
    </View>
    <View style={styles.lock}><Lock size={18} color={colors.primaryText} /><Text style={[ui.caption, ui.grow, { color: colors.primaryText }]}>Tự động trừ: {medicine.dose} {medicine.unit} (liều cố định mỗi lần)</Text></View>
    <View style={ui.card}><View style={ui.between}><View style={ui.row}><Clock3 size={22} color={colors.primary} /><View><Text style={ui.small}>Thời gian uống</Text><Text style={ui.title}>{time} • 01/12/2026</Text></View></View><Button label={editingTime ? 'Xong' : 'Sửa'} soft onPress={() => setEditingTime(value => !value)} /></View>{editingTime && <Field label="Giờ uống (HH:mm)" value={time} onChangeText={setTime} maxLength={5} keyboardType="numbers-and-punctuation" />}</View>
    <View style={ui.card}><View style={ui.between}><Text style={ui.title}>Ảnh xác nhận uống thuốc</Text><Badge>Bắt buộc</Badge></View><Text style={ui.small}>Chụp ảnh cốc nước hoặc vỉ thuốc trước khi uống. Ảnh tối đa 5 MB.</Text><PhotoInput uri={image} onChange={setImage} /></View>
  </Screen>;
}
const styles = StyleSheet.create({ lock: { backgroundColor: colors.mint, borderRadius: radius.pill, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 8 } });
