import { Tabs, Redirect } from 'expo-router';
import { Text, View, ActivityIndicator } from 'react-native';
import { useAuth } from '../../auth';
import { colors } from '../../theme';

function TabIcon({ label, color }: { label: string; color: string }) {
  return <Text style={{ color, fontSize: 11, fontWeight: '600' }}>{label}</Text>;
}

export default function TabsLayout() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, justifyContent: 'center' }}>
        <ActivityIndicator color={colors.gold} size="large" />
      </View>
    );
  }
  if (!user) return <Redirect href="/(auth)/login" />;
  if (!user.preferences || user.preferences.length === 0) return <Redirect href="/onboarding" />;

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.bg },
        headerTintColor: colors.text,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border, height: 62, paddingBottom: 8 },
        tabBarActiveTintColor: colors.gold,
        tabBarInactiveTintColor: colors.textFaint,
        tabBarShowLabel: false,
      }}
    >
      <Tabs.Screen name="index" options={{ title: '홈', tabBarIcon: ({ color }) => <TabIcon label="홈" color={color} /> }} />
      <Tabs.Screen name="cochef" options={{ title: '코셰프픽', tabBarIcon: ({ color }) => <TabIcon label="코셰프픽" color={color} /> }} />
      <Tabs.Screen name="nearby" options={{ title: '내 주변', tabBarIcon: ({ color }) => <TabIcon label="내 주변" color={color} /> }} />
      <Tabs.Screen name="saved" options={{ title: '찜', tabBarIcon: ({ color }) => <TabIcon label="찜" color={color} /> }} />
      <Tabs.Screen name="profile" options={{ title: '마이', tabBarIcon: ({ color }) => <TabIcon label="마이" color={color} /> }} />
    </Tabs>
  );
}
