import { useEffect, useState, useCallback } from 'react';
import { ScrollView, View, Text, Pressable, ActivityIndicator, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { DiscoverApi } from '../../api';
import { CourseCard } from '../../CourseCard';
import { ScreenHeader } from '../../ui';
import { colors, spacing, font } from '../../theme';
import type { HomeFeed } from '../../types';

function Section({ title, courses }: { title: string; courses: any[] }) {
  if (!courses || courses.length === 0) return null;
  return (
    <View style={{ marginBottom: spacing.xl }}>
      <Text style={{ color: colors.text, fontSize: 18, fontFamily: font.serif, marginBottom: spacing.md, paddingHorizontal: spacing.xl }}>
        {title}
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: spacing.xl }}>
        {courses.map((c) => <CourseCard key={c.id} course={c} />)}
      </ScrollView>
    </View>
  );
}

export default function Home() {
  const router = useRouter();
  const [feed, setFeed] = useState<HomeFeed | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await DiscoverApi.home();
      setFeed(data as HomeFeed);
    } catch {
      setFeed(null);
    }
  }, []);

  useEffect(() => { load().finally(() => setLoading(false)); }, [load]);

  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  if (loading) {
    return <View style={{ flex: 1, backgroundColor: colors.bg, justifyContent: 'center' }}><ActivityIndicator color={colors.gold} /></View>;
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader />
      <ScrollView
        style={{ flex: 1 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.gold} />}
      >
        <View style={{ paddingHorizontal: spacing.xl, paddingBottom: spacing.lg }}>
          <Text style={{ color: colors.gold, fontSize: 26, fontFamily: font.serif, lineHeight: 34 }}>
            {feed?.mainPhrase ?? '오늘 뭐하지?\n코슐랭이 골라줄게.'}
          </Text>
          <Pressable
            onPress={() => router.push('/search')}
            style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderRadius: 12, paddingHorizontal: spacing.lg, paddingVertical: spacing.md, borderWidth: 1, borderColor: colors.border, marginTop: spacing.lg }}
          >
            <Text style={{ color: colors.textFaint, marginRight: spacing.sm }}>🔍</Text>
            <Text style={{ color: colors.textFaint, fontFamily: font.body }}>테마·지역·꿀팁으로 검색</Text>
          </Pressable>
        </View>

        <Section title="이번 주 인기 코스" courses={feed?.weeklyPopular?.courses ?? []} />
        <Section title="MD 픽" courses={feed?.mdPick ?? []} />
        <Section title="코셰프 픽" courses={feed?.cochefPick ?? []} />

        {(!feed || (feed.weeklyPopular?.courses?.length ?? 0) === 0) ? (
          <View style={{ padding: spacing.xl }}>
            <Text style={{ color: colors.textFaint, fontFamily: font.body }}>아직 코스가 없어요. 서버에 코스를 추가하면 여기 나타나요.</Text>
          </View>
        ) : null}
        <View style={{ height: spacing.xxl }} />
      </ScrollView>
    </View>
  );
}