import { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { Camera, ImagePlus } from 'lucide-react-native';
import { Button, ui } from '@/components/medicine-ui';
import { pickMedicinePhoto, PhotoInputError } from '@/helpers/medicine-photo';
import type { PhotoAttachment } from '@/types/medicine';
import { colors, radius } from '@/theme/tokens';

export function PhotoInput({ uri, onChange, helperText }: { uri?: string; onChange: (uri: string, photo: PhotoAttachment) => void; helperText?: string }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function pick(source: 'camera' | 'library') {
    setError(''); setBusy(true);
    try { const photo = await pickMedicinePhoto(source); if (photo) onChange(photo.uri, photo); }
    catch (cause) { setError(cause instanceof PhotoInputError ? cause.message : 'Không thể mở ảnh. Vui lòng thử lại hoặc chọn ảnh từ thư viện.'); }
    finally { setBusy(false); }
  }
  return <View style={ui.gap}>
    <View style={styles.preview}>{uri ? <Image accessibilityLabel="Ảnh đã chọn" source={{ uri }} style={styles.image} resizeMode="cover" /> : <><ImagePlus size={36} color={colors.primary} /><Text style={ui.body}>Thêm ảnh thuốc hoặc cốc nước</Text></>}</View>
    <View style={ui.between}><Button soft disabled={busy} label="Chụp ảnh" icon={<Camera size={18} color={colors.primaryText} />} onPress={() => void pick('camera')} /><Button soft disabled={busy} label="Chọn ảnh" icon={<ImagePlus size={18} color={colors.primaryText} />} onPress={() => void pick('library')} /></View>
    {busy && <Text accessibilityLiveRegion="polite" style={ui.small}>Đang xử lý ảnh…</Text>}
    {helperText && <Text accessibilityLiveRegion="polite" style={ui.small}>{helperText}</Text>}
    {!!error && <Text accessibilityRole="alert" style={ui.error}>{error}</Text>}
  </View>;
}
const styles = StyleSheet.create({ preview: { height: 160, borderRadius: radius.card, backgroundColor: colors.tealSoft, alignItems: 'center', justifyContent: 'center', gap: 8, overflow: 'hidden' }, image: { width: '100%', height: '100%' } });
