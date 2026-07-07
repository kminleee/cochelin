import { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, ActivityIndicator, RefreshControl } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { SavesApi } from '../../api';
import { colors, spacing, font, radius } from '../../theme';

export default function Saved() {
  const router = useRouter();
  const [data, setData] = useState<any>({ courses: [], places: [] });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await SavesApi.list('all');
      setData(res);
    } catch {
      setData({ courses: [], places: [] });
    }
  }, []);

  useFocusEffect(useCallback(() => { load().finally(() => setLoading(false)); }, [load]));

  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  if (loading) return <View style={{ flex: 1, backgroundColor: colors.bg, justifyContent: 'center' }}><ActivityIndicator color={colors.gold} /></View>;

  const courses = data.courses ?? [];
  const places = data.places ?? [];

  return (
    <FlatList
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: spacing.xl }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.gold} />}
      data={courses}
      keyExtractor={(i: any) => i.id}
      ListHeaderComponent={<Text style={{ color: colors.text, fontSize: 22, fontFamily: font.serif, marginBottom: spacing.lg }}>찜한 코스</Text>}
      ListEmptyComponent={<Text style={{ color: colors.textFaint }}>아직 찜한 코스가 없어요.</Text>}
      renderItem={({ item }: any) => (
        <View
          onTouchEnd={() => router.push(`/course/${item.id}`)}
          style={{ backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.md, borderWidth: 1, borderColor: colors.border }}
        >
          <Text style={{ color: colors.text, fontSize: 16, fontFamily: font.serif }}>{item.title}</Text>
          <Text style={{ color: colors.textFaint, marginTop: 4, fontSize: 12 }}>{item.region ?? ''} · ♡ {item.saveCount ?? 0}</Text>
        </View>
      )}
      ListFooterComponent={
        <View style={{ marginTop: spacing.xl }}>
          <Text style={{ color: colors.text, fontSize: 22, fontFamily: font.serif, marginBottom: spacing.lg }}>찜한 장소</Text>
          {places.length === 0 ? (
            <Text style={{ color: colors.textFaint }}>아직 찜한 장소가 없어요.</Text>
          ) : (
            places.map((p: any) => (
              <View key={p.id} style={{ backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.md, borderWidth: 1, borderColor: colors.border }}>
                <Text style={{ color: colors.text, fontSize: 15 }}>{p.name}</Text>
                <Text style={{ color: colors.textFaint, marginTop: 4, fontSize: 12 }}>{p.region ?? ''} {p.category ?? ''}</Text>
              </View>
            ))
          )}
        </View>
      }
    />
  );
}
