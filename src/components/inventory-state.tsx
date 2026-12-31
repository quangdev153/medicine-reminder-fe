import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { RefreshCw } from 'lucide-react-native';
import { colors } from '@/theme/tokens';
import { ui } from '@/components/medicine-ui';

export function InventoryState({ loading, error, empty, onRetry }: { loading: boolean; error: string; empty: boolean; onRetry: () => void }) {
  if (loading) return <View accessibilityLiveRegion="polite" style={ui.state}><ActivityIndicator color={colors.primary} /><Text style={ui.body}>Đang tải tủ thuốc…</Text></View>;
  if (error) return <View accessibilityLiveRegion="assertive" style={ui.state}><Text style={ui.error}>{error}</Text><Pressable accessibilityRole="button" onPress={onRetry} style={ui.softButton}><RefreshCw size={16} color={colors.primaryText} /><Text style={ui.label}>Thử lại</Text></Pressable></View>;
  if (empty) return <View style={ui.state}><Text style={ui.title}>Tủ thuốc đang trống</Text><Text style={ui.body}>Thêm thuốc đầu tiên để bắt đầu theo dõi.</Text></View>;
  return null;
}
