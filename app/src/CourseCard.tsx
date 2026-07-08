import { Pressable, View, Text, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, spacing, radius, font } from './theme';
import type { Course } from './types';

export function CourseCard({ course }: { course: Course }) {
  const router = useRouter();
  const cover = course.coverImageUrl || `https://picsum.photos/seed/${course.id}/400/260`;

  return (
    <Pressable
      onPress={() => router.push(`/course/${course.id}`)}
      style={{
        width: 240, marginRight: spacing.md, backgroundColor: colors.surface,
        borderRadius: radius.lg, overflow: 'hidden', borderWidth: 1, borderColor: colors.border,
      }}
    >
      <View style={{ height: 140, backgroundColor: colors.surface2 }}>
        <Image source={{ uri: cover }} style={{ width: '100%', height: '100%' }} />
        {course.themeSlug ? (
          <View style={{ position: 'absolute', top: spacing.sm, left: spacing.sm, backgroundColor: 'rgba(30,20,25,0.75)', borderRadius: radius.pill, paddingHorizontal: spacing.md, paddingVertical: 3 }}>
            <Text style={{ color: colors.gold, fontSize: 10, fontFamily: font.body }}>{course.themeSlug}</Text>
          </View>
        ) : null}
      </View>
      <View style={{ padding: spacing.md, minHeight: 96 }}>
        {course.contextLabel ? (
          <Text style={{ color: colors.clay, fontSize: 12, marginBottom: 4, fontFamily: font.body }} numberOfLines={1}>
            {course.contextLabel}
          </Text>
        ) : null}
        <Text style={{ color: colors.text, fontSize: 16, fontFamily: font.serif, lineHeight: 22 }} numberOfLines={2}>
          {course.title}
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6 }}>
          <Text style={{ color: colors.textFaint, fontSize: 12, fontFamily: font.body, flex: 1 }} numberOfLines={1}>
            {course.author?.nickname ? `${course.author.nickname} · ` : ''}{course.region ?? ''}
          </Text>
          <Text style={{ color: colors.textFaint, fontSize: 12, fontFamily: font.body }}>♡ {course.saveCount ?? 0}</Text>
        </View>
      </View>
    </Pressable>
  );
}