import { useEffect, useState } from 'react';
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
import { PlacesApi, SavesApi } from '../../api';
import { colors, spacing, radius, font } from '../../theme';

const { width } = Dimensions.get('window');
type Tab = 'intro' | 'location' | 'courses';

export default function PlaceDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [place, setPlace] = useState<any>(null);
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);
  const [tab, setTab] = useState<Tab>('intro');

  useEffect(() => {
    Promise.all([
      PlacesApi.detail(id!).catch(() => null),
      PlacesApi.courses(id!).catch(() => []),
    ]).then(([p, c]: any) => {
      setPlace(p);
      setCourses(c ?? []);
      setLoading(false);
    });
  }, [id]);

  const onSave = async () => {
    try {
      await SavesApi.toggle('PLACE', id!);
      setSaved((s) => !s);
    } catch {}
  };
  const onShare = async () => {
    try {
      await Share.share({ message: `${place?.name} — 코슐랭` });
    } catch {}
  };

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, justifyContent: 'center' }}>
        <ActivityIndicator color={colors.gold} />
      </View>
    );
  }
  if (!place) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, padding: spacing.xl }}>
        <Text style={{ color: colors.textFaint }}>장소를 불러오지 못했어요.</Text>
      </View>
    );
  }

  const cover = `https://picsum.photos/seed/${place.id}/800/500`;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <Pressable
        onPress={() => router.back()}
        style={{ position: 'absolute', top: spacing.xxl, left: spacing.lg, zIndex: 10, backgroundColor: 'rgba(0,0,0,0.4)', width: 36, height: 36, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' }}
      >
        <Text style={{ color: '#fff', fontSize: 20 }}>‹</Text>
      </Pressable>

      <ScrollView>
        <Image source={{ uri: cover }} style={{ width, height: 200 }} />

        <View style={{ padding: spacing.xl }}>
          <Text style={{ color: colors.text, fontSize: 22, fontFamily: font.serif }}>{place.name}</Text>
          <Text style={{ color: colors.textFaint, fontSize: 13, marginTop: 4 }}>
            {place.category ?? ''} {place.region ? `· ${place.region}` : ''}
          </Text>
          <Text style={{ color: colors.textFaint, fontSize: 12, marginTop: 6 }}>
            👁 {place.viewCount ?? 0} · ♡ {place.saveCount ?? 0}
          </Text>

          <View style={{ flexDirection: 'row', marginTop: spacing.lg }}>
            <Pressable onPress={onSave} style={{ flex: 1, backgroundColor: saved ? colors.surface : colors.gold, borderRadius: radius.md, paddingVertical: spacing.md, alignItems: 'center', marginRight: spacing.sm, borderWidth: saved ? 1 : 0, borderColor: colors.gold }}>
              <Text style={{ color: saved ? colors.gold : colors.bg, fontWeight: '700' }}>{saved ? '♥ 저장됨' : '♡ 장소 저장'}</Text>
            </Pressable>
            <Pressable onPress={onShare} style={{ paddingHorizontal: spacing.xl, backgroundColor: colors.surface, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border }}>
              <Text style={{ color: colors.text }}>공유</Text>
            </Pressable>
          </View>
        </View>

        <View style={{ flexDirection: 'row', borderBottomWidth: 1, borderColor: colors.border }}>
          {([['intro', '소개'], ['location', '위치'], ['courses', `포함 코스 ${courses.length}`]] as [Tab, string][]).map(([key, label]) => (
            <Pressable key={key} onPress={() => setTab(key)} style={{ flex: 1, paddingVertical: spacing.md, alignItems: 'center', borderBottomWidth: 2, borderColor: tab === key ? colors.gold : 'transparent' }}>
              <Text style={{ color: tab === key ? colors.gold : colors.textFaint, fontWeight: tab === key ? '700' : '400', fontSize: 13 }}>{label}</Text>
            </Pressable>
          ))}
        </View>

        <View style={{ padding: spacing.xl }}>
          {tab === 'intro' && (
            <View>
              <Text style={{ color: colors.text, lineHeight: 22 }}>{place.address ?? ''}</Text>
              <Text style={{ color: colors.textFaint, marginTop: spacing.md, fontSize: 13 }}>
                카테고리: {place.category ?? '-'}
              </Text>
            </View>
          )}

          {tab === 'location' && (
            <View style={{ backgroundColor: colors.surface2, borderRadius: radius.md, padding: spacing.lg }}>
              <Text style={{ color: colors.text }}>{place.address ?? place.roadAddress ?? '주소 정보 없음'}</Text>
              <Text style={{ color: colors.textFaint, fontSize: 12, marginTop: 6 }}>
                좌표: {Number(place.latitude)?.toFixed?.(5)}, {Number(place.longitude)?.toFixed?.(5)}
              </Text>
              <Text style={{ color: colors.textFaint, fontSize: 11, marginTop: spacing.sm }}>
                카카오맵 키 연결 시 실제 지도로 표시돼요.
              </Text>
            </View>
          )}

          {tab === 'courses' && (
            <View>
              {courses.length === 0 ? (
                <Text style={{ color: colors.textFaint }}>이 장소를 포함한 코스가 아직 없어요.</Text>
              ) : (
                courses.map((c: any) => (
                  <Pressable key={c.id} onPress={() => router.push(`/course/${c.id}`)} style={{ backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.lg, marginBottom: spacing.md, borderWidth: 1, borderColor: colors.border }}>
                    <Text style={{ color: colors.text, fontSize: 15, fontFamily: font.serif }}>{c.title}</Text>
                    <Text style={{ color: colors.textFaint, fontSize: 12, marginTop: 4 }}>
                      {c.author?.nickname ?? ''} · {c.region ?? ''} · ♡ {c.saveCount ?? 0}
                    </Text>
                  </Pressable>
                ))
              )}
            </View>
          )}
        </View>
        <View style={{ height: spacing.xxl }} />
      </ScrollView>
    </View>
  );
}