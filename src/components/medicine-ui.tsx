import type { PropsWithChildren, ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type TextInputProps, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { ArrowLeft, Pill } from 'lucide-react-native';
import { colors, radius, shadows, typography } from '@/theme/tokens';
import type { Medicine } from '@/data/demo-data';
import { Image } from 'react-native';

export function Screen({ children, footer, tabs = false }: PropsWithChildren<{ footer?: ReactNode; tabs?: boolean }>) {
  return <SafeAreaView edges={tabs ? ['top', 'left', 'right'] : ['top', 'bottom', 'left', 'right']} style={ui.screen}>
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[ui.content, tabs && { paddingBottom: 120 }]} showsVerticalScrollIndicator={false}>{children}</ScrollView>
    {footer && <View style={ui.footer}>{footer}</View>}
  </SafeAreaView>;
}
export function Button({ label, onPress, soft = false, disabled = false, icon }: { label: string; onPress: () => void; soft?: boolean; disabled?: boolean; icon?: ReactNode }) {
  return <Pressable accessibilityRole="button" accessibilityState={{ disabled }} disabled={disabled} onPress={onPress} style={({ pressed }) => [ui.button, soft ? ui.softButton : ui.primaryButton, (pressed || disabled) && { opacity: disabled ? 0.45 : 0.75 }]}>
    {icon}<Text style={[typography.label, { color: soft ? colors.primaryText : colors.surface }]}>{label}</Text>
  </Pressable>;
}
export function BackHeader({ title }: { title: string }) {
  return <View style={ui.row}><Pressable accessibilityRole="button" accessibilityLabel="Quay lại" onPress={() => router.canGoBack() ? router.back() : router.replace('/')} style={ui.iconButton}><ArrowLeft size={22} color={colors.text} /></Pressable><Text accessibilityRole="header" style={[ui.heading, ui.grow, { textAlign: 'center' }]}>{title}</Text><View style={{ width: 44 }} /></View>;
}
export function Badge({ children, warning = false }: PropsWithChildren<{ warning?: boolean }>) {
  return <View style={[ui.badge, warning && { backgroundColor: colors.warningSoft }]}><Text style={[typography.caption, { color: warning ? colors.warning : colors.primaryText }]}>{children}</Text></View>;
}
export function Field({ label, ...props }: TextInputProps & { label: string }) {
  return <View style={ui.gap}><Text style={ui.label}>{label}</Text><TextInput accessibilityLabel={label} placeholderTextColor={colors.secondary} {...props} style={[ui.input, props.style]} /></View>;
}
export function MedicineCard({ medicine, overview = false, taken }: { medicine: Medicine; overview?: boolean; taken?: { takenCount: number; totalPillsTaken: number } }) {
  return <View style={ui.card}><View style={ui.row}><View style={ui.medicineIcon}>{medicine.photoUrl ? <Image source={{ uri: medicine.photoUrl }} accessibilityLabel={`Ảnh ${medicine.name}`} style={ui.medicinePhoto} /> : <Pill size={24} color={colors.primary} />}</View><View style={ui.grow}><Text style={ui.title}>{medicine.name}</Text>{!overview && <Badge>Liều dùng: {medicine.dose} {medicine.unit} / lần</Badge>}</View></View>
    {overview && <View style={ui.between}><Badge>{taken?.takenCount ?? 0} lần uống</Badge><Text style={ui.label}>{taken?.totalPillsTaken ?? 0} {medicine.unit}</Text></View>}
    <View style={ui.between}>{medicine.stock <= 3 ? <Badge warning>Còn {medicine.stock} {medicine.unit} • Sắp hết</Badge> : <Text style={ui.body}>Còn lại: {medicine.stock} {medicine.unit}</Text>}<Button label="Uống ngay" soft onPress={() => router.push({ pathname: '/log-dose', params: { medicineId: medicine.id } })} /></View>
  </View>;
}
export const ui = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, gap: 20, width: '100%', maxWidth: 520, alignSelf: 'center', flexGrow: 1 },
  footer: { width: '100%', maxWidth: 520, alignSelf: 'center', paddingHorizontal: 20, paddingTop: 12, paddingBottom: 12, gap: 8, backgroundColor: colors.background },
  card: { backgroundColor: colors.surface, borderRadius: radius.card, padding: 20, gap: 16, ...shadows.soft },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' },
  grow: { flex: 1, minWidth: 0, gap: 8 }, gap: { gap: 8 },
  display: { ...typography.display, color: colors.text }, heading: { ...typography.heading, color: colors.text },
  title: { ...typography.title, color: colors.text }, label: { ...typography.label, color: colors.text },
  body: { ...typography.body, color: colors.secondary }, small: { ...typography.small, color: colors.secondary },
  caption: { ...typography.caption, color: colors.secondary },
  state: { alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24, borderRadius: radius.card, backgroundColor: colors.tealSoft },
  badge: { alignSelf: 'flex-start', borderRadius: radius.pill, backgroundColor: colors.mint, paddingHorizontal: 12, paddingVertical: 6 },
  button: { minHeight: 44, paddingHorizontal: 18, paddingVertical: 12, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8 },
  primaryButton: { backgroundColor: colors.primaryDeep, ...shadows.primary }, softButton: { backgroundColor: colors.tealSoft },
  iconButton: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.tealSoft },
  medicineIcon: { width: 48, height: 48, borderRadius: 16, backgroundColor: colors.tealSoft, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  medicinePhoto: { width: '100%', height: '100%' },
  input: { backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, minHeight: 48, paddingHorizontal: 16, paddingVertical: 12, ...typography.body, color: colors.text },
  error: { ...typography.small, color: colors.error },
});
