import { useEffect, useState } from 'react';
import { ScrollView, View, Text, ActivityIndicator } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { CoursesApi, SavesApi } from '../../api';
import { Button } from '../../ui';
import { colors, spacing, font, radius } from '../../theme';
import type { Course } from '../../types';

export default function CourseDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    CoursesApi.detail(id!)
      .then((c: any) => setCourse(c))
      .catch(() => setCourse(null))
      .finally(() => setLoading(false));
  }, [id]);

  const onSave = async () => {
    try {
      await SavesApi.toggle('COURSE', id!);
      setSaved((s) => !s);
    } catch {}
  };

  if (loading) return <View style={{ flex: 1, backgroundColor: colors.bg, justifyContent: 'center' }}><ActivityIndicator color={colors.gold} /></View>;
  if (!course) return <View style={{ flex: 1, backgroundColor: colors.bg, padding: spacing.xl }}><Text style={{ color: colors.textFaint }}>코스를 불러오지 못했어요.</Text></View>;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: spacing.xl }}>
      {course.contextLabel ? <Text style={{ color: colors.clay, marginBottom: 6 }}>{course.contextLabel}</Text> : null}
      <Text style={{ color: colors.text, fontSize: 26, fontFamily: font.serif }}>{course.title}</Text>
      <Text style={{ color: colors.textFaint, marginTop: 6 }}>{course.region ?? ''} · ♡ {course.saveCount ?? 0}</Text>

      {course.body ? <Text style={{ color: colors.text, lineHeight: 24, marginTop: spacing.lg }}>{course.body}</Text> : null}

      <View style={{ marginTop: spacing.xl }}>
        <Text style={{ color: colors.text, fontSize: 18, fontFamily: font.serif, marginBottom: spacing.md }}>코스 순서</Text>
        {(course.coursePlaces ?? []).sort((a, b) => a.sortOrder - b.sortOrder).map((cp, idx) => (
          <View key={cp.id} style={{ flexDirection: 'row', marginBottom: spacing.md }}>
            <View style={{ width: 28, height: 28, borderRadius: radius.pill, backgroundColor: colors.goldSoft, alignItems: 'center', justifyContent: 'center', marginRight: spacing.md }}>
              <Text style={{ color: colors.gold, fontWeight: '700' }}>{idx + 1}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.text, fontSize: 16 }}>{cp.place?.name}</Text>
              {cp.place?.category ? <Text style={{ color: colors.textFaint, fontSize: 12 }}>{cp.place.category}</Text> : null}
              {cp.description ? <Text style={{ color: colors.textDim, marginTop: 4 }}>{cp.description}</Text> : null}
            </View>
          </View>
        ))}
      </View>

      <View style={{ height: spacing.xl }} />
      <Button label={saved ? '찜 해제' : '♡ 찜하기'} onPress={onSave} />
    </ScrollView>
  );
}
