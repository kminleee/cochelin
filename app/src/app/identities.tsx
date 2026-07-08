import { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  Pressable,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { IdentitiesApi } from '../api';
import { colors, spacing, radius, font } from '../theme';

const PROVIDER_LABEL: Record<string, string> = {
  LOCAL: '이메일',
  APPLE: 'Apple',
  KAKAO: '카카오',
  NAVER: '네이버',
  GOOGLE: 'Google',
};
const LINKABLE = ['APPLE', 'KAKAO', 'GOOGLE', 'NAVER'];

export default function Identities() {
  const router = useRouter();
  const [identities, setIdentities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const res: any = await IdentitiesApi.list();
      setIdentities(res?.identities ?? []);
    } catch {
      setIdentities([]);
    }
  }, []);

  useEffect(() => {
    load().finally(() => setLoading(false));
  }, [load]);

  const linkedProviders = new Set(identities.map((i) => i.provider));

  const onLink = async (provider: string) => {
    setBusy(true);
    try {
      // 개발용: 소셜 SDK 대신 가짜 providerId로 연결
      const providerId = `${provider.toLowerCase()}_dev_${Date.now()}`;
      await IdentitiesApi.link({ provider, providerId });
      await load();
    } catch (e: any) {
      Alert.alert('연결 실패', e.message);
    } finally {
      setBusy(false);
    }
  };

  const onUnlink = async (identity: any) => {
    if (identities.length <= 1) {
      Alert.alert('해제 불가', '마지막 로그인 수단은 해제할 수 없어요.');
      return;
    }
    Alert.alert('연결 해제', `${PROVIDER_LABEL[identity.provider] ?? identity.provider} 연결을 해제할까요?`, [
      { text: '취소', style: 'cancel' },
      {
        text: '해제',
        style: 'destructive',
        onPress: async () => {
          setBusy(true);
          try {
            await IdentitiesApi.unlink(identity.id);
            await load();
          } catch (e: any) {
            Alert.alert('해제 실패', e.message);
          } finally {
            setBusy(false);
          }
        },
      },
    ]);
  };

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, justifyContent: 'center' }}>
        <ActivityIndicator color={colors.gold} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingTop: spacing.xxl, paddingHorizontal: spacing.xl, paddingBottom: spacing.md }}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Text style={{ color: colors.text, fontSize: 22 }}>‹</Text>
        </Pressable>
        <Text style={{ color: colors.text, fontSize: 18, fontFamily: font.serif, marginLeft: spacing.md }}>
          연결된 로그인 수단
        </Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: spacing.xl }}>
        <Text style={{ color: colors.textDim, fontSize: 13, marginBottom: spacing.md }}>연결됨</Text>
        {identities.map((i) => (
          <View key={i.id} style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.lg, marginBottom: spacing.md, borderWidth: 1, borderColor: colors.border }}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.text, fontSize: 15 }}>{PROVIDER_LABEL[i.provider] ?? i.provider}</Text>
              {i.email ? <Text style={{ color: colors.textFaint, fontSize: 12, marginTop: 2 }}>{i.email}</Text> : null}
            </View>
            {identities.length > 1 ? (
              <Pressable onPress={() => onUnlink(i)} hitSlop={8}>
                <Text style={{ color: colors.danger, fontSize: 13 }}>해제</Text>
              </Pressable>
            ) : (
              <Text style={{ color: colors.textFaint, fontSize: 12 }}>기본</Text>
            )}
          </View>
        ))}

        <Text style={{ color: colors.textDim, fontSize: 13, marginTop: spacing.lg, marginBottom: spacing.md }}>추가 연결</Text>
        {LINKABLE.filter((p) => !linkedProviders.has(p)).map((p) => (
          <Pressable
            key={p}
            onPress={() => onLink(p)}
            disabled={busy}
            style={{ backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.lg, marginBottom: spacing.md, borderWidth: 1, borderColor: colors.border, opacity: busy ? 0.6 : 1 }}
          >
            <Text style={{ color: colors.gold }}>＋ {PROVIDER_LABEL[p]} 연결</Text>
          </Pressable>
        ))}
        {LINKABLE.every((p) => linkedProviders.has(p)) ? (
          <Text style={{ color: colors.textFaint, fontSize: 13 }}>모든 소셜이 연결돼 있어요.</Text>
        ) : null}
      </ScrollView>
    </View>
  );
}