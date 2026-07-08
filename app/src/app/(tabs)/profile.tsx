import { View, Text, ScrollView, Pressable } from 'react-native';
import { Button } from '../../ui';
import { useAuth } from '../../auth';
import { useRouter } from 'expo-router';
import { colors, spacing, font, radius } from '../../theme';

export default function Profile() {
  const { user, signOut } = useAuth();
  const router = useRouter();

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: spacing.xl, paddingTop: spacing.xxl }}>
      <View style={{ alignItems: 'center', marginBottom: spacing.xl }}>
        <View style={{ width: 84, height: 84, borderRadius: radius.pill, backgroundColor: colors.surface2, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.md }}>
          <Text style={{ color: colors.gold, fontSize: 32, fontFamily: font.serif }}>{user?.nickname?.[0] ?? '?'}</Text>
        </View>
        <Text style={{ color: colors.text, fontSize: 22, fontFamily: font.serif }}>{user?.nickname ?? '게스트'}</Text>
        <Text style={{ color: colors.textFaint, marginTop: 4 }}>{user?.primaryEmail ?? '소셜 계정'} · {user?.role}</Text>
      </View>

      <Row label="찜한 코스 / 장소" onPress={() => router.push('/(tabs)/saved')} />
      <Row label="연결된 로그인 수단" onPress={() => router.push('/identities')} />
      {user?.role !== 'USER' ? <Row label="＋ 코스 작성" onPress={() => router.push('/create')} /> : null}

      <View style={{ height: spacing.xl }} />
      <Button label="로그아웃" variant="ghost" onPress={async () => { await signOut(); router.replace('/(auth)/login'); }} />
    </ScrollView>
  );
}

function Row({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={{ backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.lg, marginBottom: spacing.md, borderWidth: 1, borderColor: colors.border }}
    >
      <Text style={{ color: colors.text, fontSize: 15 }}>{label}</Text>
    </Pressable>
  );
}