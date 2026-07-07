import { Pressable, View, Text, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, spacing, radius, font } from './theme';
import type { Course } from './types';

export function CourseCard({ course }: { course: Course }) {
  const router = useRouter();
  return (
    <Pressable
      onPress={() => router.push(`/course/${course.id}`)}
      style={{
        width: 240, marginRight: spacing.md, backgroundColor: colors.surface,
        borderRadius: radius.lg, overflow: 'hidden', borderWidth: 1, borderColor: colors.border,
      }}
    >
      <View style={{ height: 130, backgroundColor: colors.surface2 }}>
        {course.coverImageUrl ? (
          <Image source={{ uri: course.coverImageUrl }} style={{ width: '100%', height: '100%' }} />
        ) : null}
      </View>
      <View style={{ padding: spacing.md }}>
        {course.contextLabel ? (
          <Text style={{ color: colors.clay, fontSize: 12, marginBottom: 4 }}>{course.contextLabel}</Text>
        ) : null}
        <Text style={{ color: colors.text, fontSize: 16, fontFamily: font.serif }} numberOfLines={1}>
          {course.title}
        </Text>
        <Text style={{ color: colors.textFaint, fontSize: 12, marginTop: 4 }}>
          {course.region ?? ''} · ♡ {course.saveCount ?? 0}
        </Text>
      </View>
    </Pressable>
  );
}
