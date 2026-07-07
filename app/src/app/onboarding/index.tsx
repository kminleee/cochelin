import { useState } from 'react';
import { View, Text, Pressable, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, H1, Body, Button } from '../../ui';
import { UsersApi } from '../../api';
import { useAuth } from '../../auth';
import { colors, spacing, radius } from '../../theme';

// 온보딩 취향 카드 (동네 선택은 앱 내에서 별도 처리 — 여기 제외)
const TILES = [
  { slug: 'date', label: '데이트' },
  { slug: 'cafe', label: '카페' },
  { slug: 'exhibition', label: '전시' },
  { slug: 'walk', label: '산책' },
  { slug: 'bread', label: '빵집 투어' },
  { slug: 'study', label: '카공' },
  { slug: 'indoor', label: '실내' },
  { slug: 'night', label: '밤나들이' },
];

export default function Onboarding() {
  const router = useRouter();
  const { refresh } = useAuth();
  const [picked, setPicked] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const toggle = (slug: string) =>
    setPicked((p) => (p.includes(slug) ? p.filter((s) => s !== slug) : [...p, slug]));

  const onDone = async () => {
    if (picked.length === 0) {
      Alert.alert('취향 선택', '하나 이상 골라 주세요.');
      return;
    }
    setLoading(true);
    try {
      await UsersApi.onboarding(picked);
      await refresh();
      router.replace('/');
    } catch (e: any) {
      Alert.alert('저장 실패', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <View style={{ marginTop: spacing.xxl, marginBottom: spacing.xl }}>
        <H1>뭘 좋아하세요?</H1>
        <Body dim>고른 취향으로 첫 발견을 채워드려요.</Body>
      </View>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
          {TILES.map((t) => {
            const on = picked.includes(t.slug);
            return (
              <Pressable
                key={t.slug}
                onPress={() => toggle(t.slug)}
                style={{
                  width: '48%', height: 90, borderRadius: radius.lg, marginBottom: spacing.md,
                  alignItems: 'center', justifyContent: 'center',
                  backgroundColor: on ? colors.goldSoft : colors.surface,
                  borderWidth: 1.5, borderColor: on ? colors.gold : colors.border,
                }}
              >
                <Text style={{ color: on ? colors.gold : colors.text, fontSize: 16, fontWeight: '600' }}>
                  {t.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <View style={{ height: spacing.lg }} />
        <Button label={`시작하기 (${picked.length})`} onPress={onDone} loading={loading} />
      </ScrollView>
    </Screen>
  );
}
