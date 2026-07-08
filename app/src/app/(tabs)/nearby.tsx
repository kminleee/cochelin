import { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as Location from 'expo-location';
import { RecommendApi } from '../../api';
import { colors, spacing, radius, font } from '../../theme';

export default function Nearby() {
  const router = useRouter();
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [items, setItems] = useState<any[]>([]);
  const [source, setSource] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [permDenied, setPermDenied] = useState(false);

  const load = useCallback(async () => {
    try {
      // 일회성 위치 (LOC: 저장 안 함)
      const { status } = await Location.requestForegroundPermissionsAsync();
      let lat: number | undefined;
      let lng: number | undefined;
      if (status === 'granted') {
        const pos = await Location.getCurrentPositionAsync({});
        lat = pos.coords.latitude;
        lng = pos.coords.longitude;
        setCoords({ lat, lng });
        setPermDenied(false);
      } else {
        setPermDenied(true);
      }
      const res: any = await RecommendApi.nearby({ lat, lng });
      setItems(res?.items ?? []);
      setSource(res?.source ?? '');
    } catch {
      setItems([]);
    }
  }, []);

  useEffect(() => {
    load().finally(() => setLoading(false));
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, justifyContent: 'center' }}>
        <ActivityIndicator color={colors.gold} />
      </View>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: spacing.xl, paddingTop: spacing.xxl }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.gold} />}
    >
      <Text style={{ color: colors.text, fontSize: 22, fontFamily: font.serif }}>내 주변</Text>
      <Text style={{ color: colors.textFaint, fontSize: 13, marginTop: 4 }}>
        {permDenied
          ? '위치 권한이 없어 인기 코스를 보여드려요.'
          : coords
          ? `내 위치 기준 · ${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)}`
          : '위치 불러오는 중…'}
      </Text>

      {/* 간이 지도(핀 표시) */}
      <View style={{ height: 180, backgroundColor: colors.surface2, borderRadius: radius.md, marginVertical: spacing.lg, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
        <Text style={{ color: colors.textFaint, fontSize: 12 }}>
          {coords ? '📍 내 위치 주변' : '위치 정보 없음'}
        </Text>
        <Text style={{ color: colors.textFaint, fontSize: 11, marginTop: 4 }}>
          카카오맵 키 연결 시 실제 지도로 표시돼요.
        </Text>
      </View>

      <Text style={{ color: colors.text, fontSize: 16, fontFamily: font.serif, marginBottom: spacing.md }}>
        내 위치 기준 추천 코스
      </Text>

      {items.length === 0 ? (
        <Text style={{ color: colors.textFaint }}>추천할 코스가 아직 없어요.</Text>
      ) : (
        items.map((c: any) => (
          <Pressable
            key={c.id}
            onPress={() => router.push(`/course/${c.id}`)}
            style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.lg, marginBottom: spacing.md, borderWidth: 1, borderColor: colors.border }}
          >
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.text, fontSize: 15, fontFamily: font.serif }}>{c.title}</Text>
              <Text style={{ color: colors.textFaint, fontSize: 12, marginTop: 4 }}>
                {c.region ?? ''} · ♡ {c.saveCount ?? 0}
              </Text>
            </View>
            <Text style={{ color: colors.textFaint }}>›</Text>
          </Pressable>
        ))
      )}
    </ScrollView>
  );
}