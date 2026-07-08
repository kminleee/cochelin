import { useEffect, useState } from 'react';
import { View, Text, FlatList, Image, Pressable, ActivityIndicator } from 'react-native';
import { DiscoverApi } from '../../api';
import { ScreenHeader } from '../../ui';
import { colors, spacing, font, radius } from '../../theme';
import { useRouter } from 'expo-router';
import type { Course } from '../../types';

export default function Cochef() {
  const router = useRouter();
  const [items, setItems] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    DiscoverApi.cochefPick()
      .then((res: any) => setItems(res.items ?? res ?? []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <View style={{ flex: 1, backgroundColor: colors.bg, justifyContent: 'center' }}><ActivityIndicator color={colors.gold} /></View>;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader title="코셰프 픽" subtitle="엄선된 크리에이터가 셀렉한 코스" />
      <FlatList
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: spacing.xl, paddingTop: spacing.sm }}
        data={items}
        keyExtractor={(i) => i.id}
        ListEmptyComponent={<Text style={{ color: colors.textFaint, fontFamily: font.body }}>아직 코셰프 코스가 없어요.</Text>}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => router.push(`/course/${item.id}`)}
            style={{ flexDirection: 'row', backgroundColor: colors.surface, borderRadius: radius.lg, marginBottom: spacing.md, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' }}
          >
            <Image
              source={{ uri: item.coverImageUrl || `https://picsum.photos/seed/${item.id}/200/200` }}
              style={{ width: 96, height: 96 }}
            />
            <View style={{ flex: 1, padding: spacing.md, justifyContent: 'center' }}>
              {item.contextLabel ? (
                <Text style={{ color: colors.clay, fontSize: 11, fontFamily: font.body, marginBottom: 3 }} numberOfLines={1}>{item.contextLabel}</Text>
              ) : null}
              <Text style={{ color: colors.text, fontSize: 16, fontFamily: font.serif }} numberOfLines={2}>{item.title}</Text>
              <Text style={{ color: colors.textFaint, marginTop: 5, fontSize: 12, fontFamily: font.body }} numberOfLines={1}>
                {item.author?.nickname ?? ''} · {item.region ?? ''} · ♡ {item.saveCount ?? 0}
              </Text>
            </View>
          </Pressable>
        )}
      />
    </View>
  );
}