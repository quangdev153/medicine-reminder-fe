import { useCallback, useEffect, useRef, useState } from 'react';
import { router } from 'expo-router';
import { Minus, Plus } from 'lucide-react-native';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { BackHeader, Badge, Button, Field, Screen, ui } from '@/components/medicine-ui';
import { PhotoInput } from '@/components/photo-input';
import { createMedicine, extractMedicineName } from '@/api/medicines';
import { ApiError, errorMessage } from '@/api/client';
import type { PhotoAttachment } from '@/types/medicine';
import { colors, radius } from '@/theme/tokens';

export default function AddMedicineScreen() {
  const [name, setName] = useState(''); const [stock, setStock] = useState('10'); const [unit, setUnit] = useState('viên'); const [dose, setDose] = useState('2');
  const [image, setImage] = useState<string>(); const [photo, setPhoto] = useState<PhotoAttachment>();
  const [recognizing, setRecognizing] = useState(false); const [saving, setSaving] = useState(false); const [message, setMessage] = useState(''); const [error, setError] = useState('');
  const mounted = useRef(true); const currentName = useRef(''); const extractController = useRef<AbortController | null>(null);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; extractController.current?.abort(); }; }, []);
  const selectPhoto = useCallback((uri: string, value: PhotoAttachment) => {
    extractController.current?.abort();
    setImage(uri); setPhoto(value); setError(''); setMessage('');
    const controller = new AbortController(); extractController.current = controller;
    setRecognizing(true);
    void extractMedicineName(value, controller.signal).then(suggested => {
      if (!mounted.current || controller.signal.aborted) return;
      if (suggested && !currentName.current.trim()) { currentName.current = suggested.trim(); setName(suggested.trim()); }
    }).catch(() => {
      // AI recognition is best-effort. The manual name field remains available.
    }).finally(() => { if (mounted.current && !controller.signal.aborted) setRecognizing(false); });
  }, []);
  function validate() {
    if (!name.trim() && !photo) return 'Vui lòng nhập tên thuốc hoặc chọn ảnh.';
    if (!/^\d+$/.test(stock) || !Number.isSafeInteger(Number(stock))) return 'Số lượng tồn kho phải là số nguyên không âm.';
    if (!/^\d+$/.test(dose) || !Number.isSafeInteger(Number(dose)) || Number(dose) < 1) return 'Liều phải là số nguyên lớn hơn 0.';
    if (!unit.trim()) return 'Vui lòng nhập đơn vị.';
    return '';
  }
  async function save() {
    if (saving) return;
    const validation = validate(); if (validation) { setError(validation); return; }
    setError(''); setMessage(''); setSaving(true);
    try {
      await createMedicine({ name: name.trim(), quantity: Number(stock), unit: unit.trim(), dose: Number(dose), photo });
      Alert.alert('Đã thêm thuốc', 'Thuốc đã được lưu thành công.', [{ text: 'Tiếp tục', onPress: () => router.replace('/(tabs)/medicines') }]);
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 409) setMessage(`${errorMessage(cause)} Tủ thuốc sẽ được tải lại khi quay về.`);
      else setError(errorMessage(cause));
    } finally { setSaving(false); }
  }
  return <Screen footer={<><Text accessibilityLiveRegion="polite" style={error ? ui.error : ui.small}>{error || message}</Text><Button label={saving ? 'Đang lưu…' : 'Lưu thuốc'} disabled={saving} onPress={() => void save()} /></>}>
    <BackHeader title="Thêm thuốc mới" />
    <View style={ui.card}>
      <PhotoInput uri={image} onChange={selectPhoto} helperText={recognizing ? 'Đang nhận diện tên thuốc…' : undefined} />
      {recognizing && <ActivityIndicator color={colors.primary} />}
      <Badge>✦ Nhận diện tên thuốc từ ảnh</Badge>
      <Field label="Tên thuốc (không bắt buộc nếu có ảnh)" value={name} onChangeText={value => { currentName.current = value; setName(value); }} />
      <Text style={ui.small}>Bạn có thể chỉnh sửa hoặc để trống nếu đã chọn ảnh thuốc.</Text>
      <View style={styles.two}>
        <View style={ui.grow}><Field label="Số lượng tồn kho" value={stock} onChangeText={setStock} keyboardType="number-pad" /></View>
        <View style={ui.grow}><Field label="Đơn vị" value={unit} onChangeText={setUnit} /><View style={styles.units}>{['viên', 'gói', 'ml'].map(item => <Pressable accessibilityRole="button" accessibilityState={{ selected: unit === item }} key={item} onPress={() => setUnit(item)} style={[styles.unit, unit === item && { backgroundColor: colors.mint }]}><Text style={ui.caption}>{item}</Text></Pressable>)}</View></View>
      </View>
      <Text style={ui.label}>Liều cố định mỗi lần uống</Text>
      <View style={styles.dose}><Pressable accessibilityRole="button" accessibilityLabel="Giảm liều" onPress={() => setDose(value => String(Math.max(1, (Number(value) || 1) - 1)))} style={ui.iconButton}><Minus size={20} color={colors.text} /></Pressable><Field label="Liều" value={dose} onChangeText={setDose} keyboardType="number-pad" style={{ width: 60, textAlign: 'center' }} /><Pressable accessibilityRole="button" accessibilityLabel="Tăng liều" onPress={() => setDose(value => String((Number(value) || 0) + 1))} style={ui.iconButton}><Plus size={20} color={colors.text} /></Pressable></View>
      <Badge>{unit} / lần</Badge>
      <Text style={ui.body}>Liều cố định sẽ được áp dụng mỗi lần ghi nhận.</Text>
    </View>
  </Screen>;
}
const styles = StyleSheet.create({ two: { flexDirection: 'row', gap: 12 }, units: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 }, unit: { minHeight: 44, paddingHorizontal: 10, paddingVertical: 12, borderRadius: radius.pill, backgroundColor: colors.background }, dose: { borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', padding: 8 } });
