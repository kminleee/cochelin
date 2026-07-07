import { useEffect, useState, useCallback } from 'react';
import { ScrollView, View, Text, ActivityIndicator, RefreshControl } from 'react-native';
import { DiscoverApi } from '../../api';
import { CourseCard } from '../../CourseCard';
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
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.gold} />}
    >
      <View style={{ padding: spacing.xl, paddingTop: spacing.xxl }}>
        <Text style={{ color: colors.gold, fontSize: 26, fontFamily: font.serif }}>
          {feed?.mainPhrase ?? '오늘 뭐하지? 코슐랭이 골라줄게.'}
        </Text>
      </View>
      <Section title="이번 주 인기 코스" courses={feed?.weeklyPopular?.courses ?? []} />
      <Section title="MD 픽" courses={feed?.mdPick ?? []} />
      <Section title="코셰프 픽" courses={feed?.cochefPick ?? []} />
      {(!feed || (feed.weeklyPopular?.courses?.length ?? 0) === 0) ? (
        <View style={{ padding: spacing.xl }}>
          <Text style={{ color: colors.textFaint }}>아직 코스가 없어요. 서버에 코스를 추가하면 여기 나타나요.</Text>
        </View>
      ) : null}
      <View style={{ height: spacing.xxl }} />
    </ScrollView>
  );
}
