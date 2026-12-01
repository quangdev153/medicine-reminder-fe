import { Tabs } from 'expo-router';
import { House, History as HistoryIcon, Pill } from 'lucide-react-native';
import { colors } from '@/theme/tokens';

export default function TabLayout() {
  return <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: colors.primaryText, tabBarInactiveTintColor: colors.secondary, tabBarHideOnKeyboard: true, tabBarStyle: { height: 76, paddingTop: 8, paddingBottom: 12, backgroundColor: '#FFFFFF', borderTopColor: '#E5E7EB' }, tabBarLabelStyle: { fontSize: 12, fontWeight: '600' } }}>
    <Tabs.Screen name="index" options={{ title: 'Tổng quan', tabBarIcon: ({ color, size }) => <House color={color} size={size} /> }} />
    <Tabs.Screen name="medicines" options={{ title: 'Tủ thuốc', tabBarIcon: ({ color, size }) => <Pill color={color} size={size} /> }} />
    <Tabs.Screen name="history" options={{ title: 'Lịch sử', tabBarIcon: ({ color, size }) => <HistoryIcon color={color} size={size} /> }} />
  </Tabs>;
}
