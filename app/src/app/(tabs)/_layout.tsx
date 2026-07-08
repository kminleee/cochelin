import { Tabs, Redirect } from 'expo-router';
import { View, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../auth';
import { colors } from '../../theme';

type IconName = keyof typeof Ionicons.glyphMap;

function icon(focused: string, unfocused: string) {
  return ({ color, focused: f }: { color: string; focused: boolean }) => (
    <Ionicons name={(f ? focused : unfocused) as IconName} size={22} color={color} />
  );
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
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: 64,
          paddingBottom: 10,
          paddingTop: 8,
        },
        tabBarActiveTintColor: colors.gold,
        tabBarInactiveTintColor: colors.textFaint,
        tabBarLabelStyle: { fontSize: 10, fontFamily: 'GothicA1' },
      }}
    >
      <Tabs.Screen name="index" options={{ title: '홈', tabBarIcon: icon('home', 'home-outline') }} />
      <Tabs.Screen name="cochef" options={{ title: '코셰프픽', tabBarIcon: icon('restaurant', 'restaurant-outline') }} />
      <Tabs.Screen name="nearby" options={{ title: '내 주변', tabBarIcon: icon('location', 'location-outline') }} />
      <Tabs.Screen name="saved" options={{ title: '찜', tabBarIcon: icon('heart', 'heart-outline') }} />
      <Tabs.Screen name="profile" options={{ title: '마이', tabBarIcon: icon('person', 'person-outline') }} />
    </Tabs>
  );
}