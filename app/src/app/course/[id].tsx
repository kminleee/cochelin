import { useEffect, useState, useRef } from 'react';
import {
  ScrollView,
  View,
  Text,
  Image,
  Pressable,
  ActivityIndicator,
  Share,
  Dimensions,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { CoursesApi, SavesApi } from '../../api';
import { colors, spacing, radius, font } from '../../theme';
import type { Course } from '../../types';

const { width } = Dimensions.get('window');

export default function CourseDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);
  const [tab, setTab] = useState<'post' | 'map'>('post');

  const scrollRef = useRef<ScrollView>(null);
  const mapY = useRef(0);

  useEffect(() => {
    CoursesApi.detail(id!)
      .then((c: any) => setCourse(c))
      .catch(() => setCourse(null))
      .finally(() => setLoading(false));
  }, [id]);

  const onSaveCourse = async () => {
    try {
      await SavesApi.toggle('COURSE', id!);
      setSaved((s) => !s);
    } catch {}
  };

  const onSavePlace = async (placeId: string) => {
    try {
      await SavesApi.toggle('PLACE', placeId);
    } catch {}
  };

  const onShare = async () => {
    try {
      await Share.share({ message: `${course?.title} — 코슐랭에서 발견한 코스` });
    } catch {}
  };

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, justifyContent: 'center' }}>
        <ActivityIndicator color={colors.gold} />
      </View>
    );
  }
  if (!course) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, padding: spacing.xl }}>
        <Text style={{ color: colors.textFaint }}>코스를 불러오지 못했어요.</Text>
      </View>
    );
  }

  const places = (course.coursePlaces ?? []).slice().sort((a, b) => a.sortOrder - b.sortOrder);
  const cover = course.coverImageUrl || `https://picsum.photos/seed/${course.id}/800/500`;

  const jumpTo = (which: 'post' | 'map') => {
    setTab(which);
    if (which === 'map') scrollRef.current?.scrollTo({ y: mapY.current - 60, animated: true });
    else scrollRef.current?.scrollTo({ y: 0, animated: true });
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <Pressable
        onPress={() => router.back()}
        style={{ position: 'absolute', top: spacing.xxl, left: spacing.lg, zIndex: 10, backgroundColor: 'rgba(0,0,0,0.4)', width: 36, height: 36, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' }}
      >
        <Text style={{ color: '#fff', fontSize: 20 }}>‹</Text>
      </Pressable>

      <ScrollView
        ref={scrollRef}
        stickyHeaderIndices={[1]}
        onScroll={(e) => {
          const y = e.nativeEvent.contentOffset.y;
          setTab(y + 120 >= mapY.current ? 'map' : 'post');
        }}
        scrollEventThrottle={16}
      >
        <View>
          <Image source={{ uri: cover }} style={{ width, height: 220 }} />
          <View style={{ padding: spacing.xl }}>
            {course.contextLabel ? (
              <Text style={{ color: colors.clay, fontSize: 13, marginBottom: 6 }}>{course.contextLabel}</Text>
            ) : null}
            <Text style={{ color: colors.text, fontSize: 24, fontFamily: font.serif }}>{course.title}</Text>

            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: spacing.md }}>
              <View style={{ width: 28, height: 28, borderRadius: radius.pill, backgroundColor: colors.surface2, alignItems: 'center', justifyContent: 'center', marginRight: spacing.sm }}>
                <Text style={{ color: colors.gold, fontSize: 13 }}>{course.author?.nickname?.[0] ?? '?'}</Text>
              </View>
              <Text style={{ color: colors.textDim, fontSize: 13 }}>{course.author?.nickname ?? ''}</Text>
              {course.author?.role === 'COCHEF' ? (
                <View style={{ marginLeft: 6, backgroundColor: colors.goldSoft, borderRadius: radius.pill, paddingHorizontal: 8, paddingVertical: 2 }}>
                  <Text style={{ color: colors.gold, fontSize: 10 }}>코셰프</Text>
                </View>
              ) : null}
              {course.author?.role === 'MD' ? (
                <View style={{ marginLeft: 6, backgroundColor: 'rgba(201,113,78,0.2)', borderRadius: radius.pill, paddingHorizontal: 8, paddingVertical: 2 }}>
                  <Text style={{ color: colors.clay, fontSize: 10 }}>MD</Text>
                </View>
              ) : null}
            </View>

            <Text style={{ color: colors.textFaint, fontSize: 12, marginTop: spacing.sm }}>
              👁 {course.viewCount ?? 0} · ♡ {course.saveCount ?? 0} · {course.region ?? ''}
            </Text>

            <View style={{ flexDirection: 'row', marginTop: spacing.lg }}>
              <Pressable onPress={onSaveCourse} style={{ flex: 1, backgroundColor: saved ? colors.surface : colors.gold, borderRadius: radius.md, paddingVertical: spacing.md, alignItems: 'center', marginRight: spacing.sm, borderWidth: saved ? 1 : 0, borderColor: colors.gold }}>
                <Text style={{ color: saved ? colors.gold : colors.bg, fontWeight: '700' }}>{saved ? '♥ 저장됨' : '♡ 코스 저장'}</Text>
              </Pressable>
              <Pressable onPress={onShare} style={{ paddingHorizontal: spacing.xl, backgroundColor: colors.surface, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border }}>
                <Text style={{ color: colors.text }}>공유</Text>
              </Pressable>
            </View>
          </View>
        </View>

        <View style={{ flexDirection: 'row', backgroundColor: colors.bg, borderBottomWidth: 1, borderColor: colors.border }}>
          {(['post', 'map'] as const).map((t) => (
            <Pressable key={t} onPress={() => jumpTo(t)} style={{ flex: 1, paddingVertical: spacing.md, alignItems: 'center', borderBottomWidth: 2, borderColor: tab === t ? colors.gold : 'transparent' }}>
              <Text style={{ color: tab === t ? colors.gold : colors.textFaint, fontWeight: tab === t ? '700' : '400' }}>
                {t === 'post' ? '작성글' : '지도'}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={{ padding: spacing.xl }}>
          {course.body ? (
            <Text style={{ color: colors.text, fontSize: 15, lineHeight: 24, marginBottom: spacing.lg }}>{course.body}</Text>
          ) : null}

          {places.map((cp, idx) => (
            <View key={cp.id}>
              <Image
                source={{ uri: `https://picsum.photos/seed/${cp.id}/600/360` }}
                style={{ width: '100%', height: 160, borderRadius: radius.md, marginBottom: spacing.md }}
              />
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm }}>
                <Pressable
                  onPress={() => router.push(`/place/${cp.place.id}`)}
                  style={{ flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, borderWidth: 1, borderColor: colors.border }}
                >
                  <View style={{ width: 30, height: 30, borderRadius: radius.pill, backgroundColor: colors.goldSoft, alignItems: 'center', justifyContent: 'center', marginRight: spacing.sm }}>
                    <Text style={{ color: colors.gold, fontWeight: '700', fontSize: 13 }}>{idx + 1}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: colors.text, fontSize: 15 }}>{cp.place?.name}</Text>
                    <Text style={{ color: colors.textFaint, fontSize: 12 }}>{cp.place?.address ?? cp.place?.category ?? ''}</Text>
                  </View>
                </Pressable>
                <Pressable onPress={() => onSavePlace(cp.place.id)} hitSlop={10} style={{ paddingHorizontal: spacing.md }}>
                  <Text style={{ color: colors.gold, fontSize: 20 }}>♡</Text>
                </Pressable>
              </View>
              {cp.description ? (
                <Text style={{ color: colors.textDim, fontSize: 14, lineHeight: 22, marginBottom: spacing.lg }}>{cp.description}</Text>
              ) : (
                <View style={{ height: spacing.lg }} />
              )}
            </View>
          ))}

          {course.hashtags && course.hashtags.length > 0 ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: spacing.sm }}>
              {course.hashtags.map((h: any) => (
                <View key={h.id ?? h.name} style={{ backgroundColor: 'rgba(159,190,138,0.15)', borderRadius: radius.pill, paddingHorizontal: spacing.md, paddingVertical: 5, marginRight: 6, marginBottom: 6 }}>
                  <Text style={{ color: colors.sage, fontSize: 12 }}>#{h.name}</Text>
                </View>
              ))}
            </View>
          ) : null}
        </View>

        <View
          onLayout={(e) => { mapY.current = e.nativeEvent.layout.y; }}
          style={{ padding: spacing.xl, borderTopWidth: 6, borderColor: colors.surface }}
        >
          <Text style={{ color: colors.text, fontSize: 18, fontFamily: font.serif, marginBottom: spacing.md }}>지도 · 동선</Text>
          <View style={{ backgroundColor: colors.surface2, borderRadius: radius.md, padding: spacing.lg }}>
            {places.map((cp, idx) => (
              <View key={cp.id} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: idx === places.length - 1 ? 0 : spacing.md }}>
                <View style={{ width: 26, height: 26, borderRadius: radius.pill, backgroundColor: colors.clay, alignItems: 'center', justifyContent: 'center', marginRight: spacing.md }}>
                  <Text style={{ color: '#fff', fontSize: 12, fontWeight: '700' }}>{idx + 1}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.text, fontSize: 14 }}>{cp.place?.name}</Text>
                  <Text style={{ color: colors.textFaint, fontSize: 11 }}>
                    {cp.place?.latitude?.toFixed?.(4) ?? ''}, {cp.place?.longitude?.toFixed?.(4) ?? ''}
                  </Text>
                </View>
              </View>
            ))}
          </View>
          <Text style={{ color: colors.textFaint, fontSize: 11, marginTop: spacing.sm }}>
            카카오맵 키 연결 시 실제 지도·핀·동선으로 표시돼요.
          </Text>
        </View>

        <View style={{ height: spacing.xxl }} />
      </ScrollView>
    </View>
  );
}