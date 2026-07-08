import { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  Modal,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CoursesApi, PlacesApi, TaxonomyApi, TagsApi } from '../api';
import { colors, spacing, radius, font } from '../theme';

type PlaceBlock = {
  key: string;
  kakaoPlaceId: string;
  name: string;
  category?: string;
  address?: string;
  region?: string;
  latitude: number;
  longitude: number;
  description: string;
  honeyTipSlugs: string[];
};

export default function CreateCourse() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [title, setTitle] = useState('');
  const [type, setType] = useState<'POST' | 'REELS'>('POST');
  const [visibility, setVisibility] = useState<'PUBLIC' | 'PRIVATE'>('PUBLIC');
  const [body, setBody] = useState('');
  const [region, setRegion] = useState<string | null>(null);
  const [themeSlug, setThemeSlug] = useState<string | null>(null);
  const [places, setPlaces] = useState<PlaceBlock[]>([]);
  const [hashtags, setHashtags] = useState<string[]>([]);
  const [hashInput, setHashInput] = useState('');

  const [regions, setRegions] = useState<{ slug: string; name: string }[]>([]);
  const [themes, setThemes] = useState<{ slug: string; name: string }[]>([]);
  const [honeyTips, setHoneyTips] = useState<{ slug: string; name: string }[]>([]);

  const [sheetOpen, setSheetOpen] = useState(false);
  const [searchQ, setSearchQ] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    TaxonomyApi.regions()
      .then((r: any) => setRegions((r ?? []).map((x: any) => ({ slug: x.name, name: x.name }))))
      .catch(() => {});
    TaxonomyApi.themes().then((t: any) => setThemes(t ?? [])).catch(() => {});
    TagsApi.honeyTips().then((h: any) => setHoneyTips(h ?? [])).catch(() => {});
  }, []);

  const doSearch = async () => {
    if (!searchQ.trim()) return;
    setSearching(true);
    try {
      const res: any = await PlacesApi.search(searchQ.trim());
      setSearchResults(res ?? []);
    } catch (e: any) {
      Alert.alert('장소 검색 실패', e.message);
    } finally {
      setSearching(false);
    }
  };

  const addPlace = (p: any) => {
    const block: PlaceBlock = {
      key: `${p.kakaoPlaceId ?? Date.now()}`,
      kakaoPlaceId: String(p.kakaoPlaceId ?? ''),
      name: p.name ?? '',
      category: p.category,
      address: p.address,
      region: p.region,
      latitude: Number(p.latitude ?? 0),
      longitude: Number(p.longitude ?? 0),
      description: '',
      honeyTipSlugs: [],
    };
    setPlaces((prev) => [...prev, block]);
    setSheetOpen(false);
    setSearchQ('');
    setSearchResults([]);
  };

  const removePlace = (key: string) =>
    setPlaces((prev) => prev.filter((p) => p.key !== key));

  const updatePlaceDesc = (key: string, desc: string) =>
    setPlaces((prev) => prev.map((p) => (p.key === key ? { ...p, description: desc } : p)));

  const togglePlaceTip = (key: string, slug: string) =>
    setPlaces((prev) =>
      prev.map((p) =>
        p.key === key
          ? {
              ...p,
              honeyTipSlugs: p.honeyTipSlugs.includes(slug)
                ? p.honeyTipSlugs.filter((s) => s !== slug)
                : [...p.honeyTipSlugs, slug],
            }
          : p,
      ),
    );

  const addHash = () => {
    const t = hashInput.trim().replace(/^#/, '');
    if (t && !hashtags.includes(t)) setHashtags((h) => [...h, t]);
    setHashInput('');
  };

  const submit = async () => {
    if (!title.trim()) return Alert.alert('제목을 입력해 주세요.');
    if (places.length < 2) return Alert.alert('장소가 최소 2곳 필요해요.');

    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        type,
        visibility,
        body: body || undefined,
        region: region || undefined,
        themeSlug: themeSlug || undefined,
        hashtags: hashtags.length ? hashtags : undefined,
        places: places.map((p, i) => ({
          place: {
            kakaoPlaceId: p.kakaoPlaceId,
            name: p.name,
            category: p.category,
            address: p.address,
            region: p.region,
            latitude: p.latitude,
            longitude: p.longitude,
          },
          sortOrder: i,
          description: p.description || undefined,
          honeyTipSlugs: p.honeyTipSlugs.length ? p.honeyTipSlugs : undefined,
        })),
      };
      const created: any = await CoursesApi.create(payload);
      Alert.alert('게시 완료', '코스가 등록됐어요.');
      router.replace(`/course/${created.id}`);
    } catch (e: any) {
      Alert.alert('게시 실패', e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: insets.top + spacing.sm, paddingHorizontal: spacing.xl, paddingBottom: spacing.md }}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Text style={{ color: colors.text, fontSize: 24 }}>‹</Text>
        </Pressable>
        <Text style={{ color: colors.text, fontSize: 18, fontFamily: font.serif }}>코스 작성</Text>
        <Pressable onPress={submit} disabled={saving}>
          {saving ? <ActivityIndicator color={colors.gold} /> : <Text style={{ color: colors.gold, fontWeight: '700', fontFamily: font.bodyBold }}>게시</Text>}
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={{ padding: spacing.xl, paddingBottom: insets.bottom + spacing.xxl * 2 }}>
        <View style={{ flexDirection: 'row', marginBottom: spacing.lg }}>
          <Seg label="게시글형" on={type === 'POST'} onPress={() => setType('POST')} />
          <Seg label="릴스형" on={type === 'REELS'} onPress={() => setType('REELS')} />
          <View style={{ flex: 1 }} />
          <Seg label="공개" on={visibility === 'PUBLIC'} onPress={() => setVisibility('PUBLIC')} />
          <Seg label="비공개" on={visibility === 'PRIVATE'} onPress={() => setVisibility('PRIVATE')} />
        </View>

        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="코스 제목 (예: 성수 빵지순례 반나절)"
          placeholderTextColor={colors.textFaint}
          style={{ color: colors.text, fontSize: 20, fontFamily: font.serif, borderBottomWidth: 1, borderColor: colors.border, paddingVertical: spacing.md, marginBottom: spacing.lg }}
        />

        <TextInput
          value={body}
          onChangeText={setBody}
          placeholder="코스 소개 글을 적어보세요."
          placeholderTextColor={colors.textFaint}
          multiline
          style={{ color: colors.text, fontSize: 15, lineHeight: 22, minHeight: 80, backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.lg, marginBottom: spacing.xl, borderWidth: 1, borderColor: colors.border, textAlignVertical: 'top', fontFamily: font.body }}
        />

        <Label>지역</Label>
        <Chips items={regions} value={region} onPick={(s) => setRegion(region === s ? null : s)} />
        <Label>테마</Label>
        <Chips items={themes} value={themeSlug} onPick={(s) => setThemeSlug(themeSlug === s ? null : s)} />

        <Label>장소 · 글 (최소 2곳)</Label>
        {places.map((p, idx) => (
          <View key={p.key} style={{ backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.md, borderWidth: 1, borderColor: colors.border }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm }}>
              <View style={{ width: 24, height: 24, borderRadius: radius.pill, backgroundColor: colors.goldSoft, alignItems: 'center', justifyContent: 'center', marginRight: spacing.sm }}>
                <Text style={{ color: colors.gold, fontWeight: '700', fontSize: 12 }}>{idx + 1}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.text, fontSize: 15, fontFamily: font.body }}>{p.name}</Text>
                {p.category ? <Text style={{ color: colors.textFaint, fontSize: 11, fontFamily: font.body }}>{p.category}</Text> : null}
              </View>
              <Pressable onPress={() => removePlace(p.key)} hitSlop={10}>
                <Text style={{ color: colors.danger }}>삭제</Text>
              </Pressable>
            </View>
            <TextInput
              value={p.description}
              onChangeText={(t) => updatePlaceDesc(p.key, t)}
              placeholder="이 장소에 대한 글 (꿀팁·분위기 등)"
              placeholderTextColor={colors.textFaint}
              multiline
              style={{ color: colors.text, fontSize: 14, backgroundColor: colors.bg, borderRadius: radius.sm, padding: spacing.md, minHeight: 50, marginBottom: spacing.sm, textAlignVertical: 'top', fontFamily: font.body }}
            />
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              {honeyTips.map((h) => {
                const on = p.honeyTipSlugs.includes(h.slug);
                return (
                  <Pressable
                    key={h.slug}
                    onPress={() => togglePlaceTip(p.key, h.slug)}
                    style={{ paddingHorizontal: spacing.md, paddingVertical: 5, borderRadius: radius.pill, marginRight: 6, marginBottom: 6, backgroundColor: on ? colors.goldSoft : 'transparent', borderWidth: 1, borderColor: on ? colors.gold : colors.border }}
                  >
                    <Text style={{ color: on ? colors.gold : colors.textFaint, fontSize: 11, fontFamily: font.body }}>{h.name}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ))}

        <Pressable
          onPress={() => setSheetOpen(true)}
          style={{ borderWidth: 1, borderColor: colors.gold, borderRadius: radius.md, paddingVertical: spacing.md, alignItems: 'center', marginBottom: spacing.xl }}
        >
          <Text style={{ color: colors.gold, fontWeight: '600', fontFamily: font.bodyBold }}>＋ 장소 검색해서 추가</Text>
        </Pressable>

        <Label>해시태그</Label>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: spacing.sm }}>
          {hashtags.map((h) => (
            <Pressable key={h} onPress={() => setHashtags((prev) => prev.filter((x) => x !== h))} style={{ paddingHorizontal: spacing.md, paddingVertical: 6, borderRadius: radius.pill, marginRight: 6, marginBottom: 6, backgroundColor: 'rgba(159,190,138,0.15)' }}>
              <Text style={{ color: colors.sage, fontSize: 12, fontFamily: font.body }}>#{h} ✕</Text>
            </Pressable>
          ))}
        </View>
        <TextInput
          value={hashInput}
          onChangeText={setHashInput}
          onSubmitEditing={addHash}
          returnKeyType="done"
          placeholder="#태그 입력 후 확인 (예: 비오는날)"
          placeholderTextColor={colors.textFaint}
          style={{ color: colors.text, backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, borderWidth: 1, borderColor: colors.border, fontFamily: font.body }}
        />
      </ScrollView>

      <Modal visible={sheetOpen} transparent animationType="slide" onRequestClose={() => setSheetOpen(false)}>
        <Pressable style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' }} onPress={() => setSheetOpen(false)} />
        <View style={{ backgroundColor: colors.surface, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, padding: spacing.xl, paddingBottom: insets.bottom + spacing.xl, maxHeight: '80%' }}>
          <Text style={{ color: colors.text, fontSize: 16, fontFamily: font.serif, marginBottom: spacing.md }}>장소 추가</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: colors.bg, borderRadius: radius.md, paddingHorizontal: spacing.lg, marginBottom: spacing.md }}>
            <TextInput
              value={searchQ}
              onChangeText={setSearchQ}
              onSubmitEditing={doSearch}
              returnKeyType="search"
              placeholder="장소명 검색 (예: 센터커피)"
              placeholderTextColor={colors.textFaint}
              style={{ flex: 1, color: colors.text, paddingVertical: spacing.md, fontFamily: font.body }}
            />
            <Pressable onPress={doSearch}><Text style={{ color: colors.gold, fontFamily: font.bodyBold }}>검색</Text></Pressable>
          </View>
          {searching ? (
            <ActivityIndicator color={colors.gold} style={{ marginVertical: spacing.lg }} />
          ) : (
            <ScrollView style={{ maxHeight: 360 }}>
              {searchResults.length === 0 ? (
                <Text style={{ color: colors.textFaint, paddingVertical: spacing.md, fontFamily: font.body }}>
                  검색어를 입력하고 검색을 눌러주세요. (카카오맵)
                </Text>
              ) : (
                searchResults.map((r: any, i: number) => (
                  <Pressable key={i} onPress={() => addPlace(r)} style={{ paddingVertical: spacing.md, borderBottomWidth: 1, borderColor: colors.border }}>
                    <Text style={{ color: colors.text, fontSize: 15, fontFamily: font.body }}>{r.name}</Text>
                    <Text style={{ color: colors.textFaint, fontSize: 12, fontFamily: font.body }}>
                      {(r.category ?? '')} · {(r.address ?? '')}
                    </Text>
                  </Pressable>
                ))
              )}
            </ScrollView>
          )}
        </View>
      </Modal>
    </View>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return <Text style={{ color: colors.textDim, fontSize: 13, marginBottom: spacing.sm, marginTop: spacing.sm, fontFamily: font.body }}>{children}</Text>;
}
function Seg({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={{ paddingHorizontal: spacing.md, paddingVertical: 6, borderRadius: radius.pill, marginRight: 6, backgroundColor: on ? colors.gold : 'transparent', borderWidth: 1, borderColor: on ? colors.gold : colors.border }}>
      <Text style={{ color: on ? colors.bg : colors.textDim, fontSize: 12, fontWeight: on ? '700' : '400', fontFamily: font.body }}>{label}</Text>
    </Pressable>
  );
}
function Chips({ items, value, onPick }: { items: { slug: string; name: string }[]; value: string | null; onPick: (slug: string) => void }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: spacing.md }}>
      {items.map((it) => {
        const on = value === it.slug;
        return (
          <Pressable key={it.slug} onPress={() => onPick(it.slug)} style={{ paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radius.pill, marginRight: 6, marginBottom: 6, backgroundColor: on ? colors.goldSoft : 'transparent', borderWidth: 1, borderColor: on ? colors.gold : colors.border }}>
            <Text style={{ color: on ? colors.gold : colors.textDim, fontSize: 13, fontFamily: font.body }}>{it.name}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}