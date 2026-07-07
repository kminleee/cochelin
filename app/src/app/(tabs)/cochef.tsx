import { useEffect, useState } from 'react';
import { View, Text, FlatList, ActivityIndicator } from 'react-native';
import { DiscoverApi } from '../../api';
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
    <FlatList
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: spacing.xl }}
      data={items}
      keyExtractor={(i) => i.id}
      ListEmptyComponent={<Text style={{ color: colors.textFaint }}>아직 코셰프 코스가 없어요.</Text>}
      renderItem={({ item }) => (
        <View
          onTouchEnd={() => router.push(`/course/${item.id}`)}
          style={{ backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.md, borderWidth: 1, borderColor: colors.border }}
        >
          <Text style={{ color: colors.text, fontSize: 17, fontFamily: font.serif }}>{item.title}</Text>
          <Text style={{ color: colors.textFaint, marginTop: 4, fontSize: 12 }}>
            {item.author?.nickname ?? ''} · {item.region ?? ''} · ♡ {item.saveCount ?? 0}
          </Text>
        </View>
      )}
    />
  );
}
