import { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  FlatList,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SearchApi, TaxonomyApi, TagsApi } from '../api';
import { colors, spacing, radius, font } from '../theme';

type Tab = 'all' | 'course' | 'place';
type Sort = 'popular' | 'recent';

const CATEGORIES = ['카페', '식당', '전시', '소품샵', '산책'];

export default function Search() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('course');
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<Sort>('popular');

  const [regions, setRegions] = useState<{ slug: string; name: string }[]>([]);
  const [themes, setThemes] = useState<{ slug: string; name: string }[]>([]);
  const [honeyTips, setHoneyTips] = useState<{ slug: string; name: string }[]>([]);

  const [region, setRegion] = useState<string | null>(null);
  const [themeSlug, setThemeSlug] = useState<string | null>(null);
  const [category, setCategory] = useState<string | null>(null);
  const [pickedTips, setPickedTips] = useState<string[]>([]);

  const [sheetOpen, setSheetOpen] = useState(false);
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    TaxonomyApi.regions()
      .then((r: any) => setRegions((r ?? []).map((x: any) => ({ slug: x.name, name: x.name }))))
      .catch(() => {});
    TaxonomyApi.themes().then((t: any) => setThemes(t ?? [])).catch(() => {});
    TagsApi.honeyTips().then((h: any) => setHoneyTips(h ?? [])).catch(() => {});
  }, []);

  const filterCount =
    (region ? 1 : 0) + (themeSlug ? 1 : 0) + (category ? 1 : 0) + pickedTips.length;

  const runSearch = useCallback(async () => {
    setLoading(true);
    try {
      if (tab === 'place') {
        const res: any = await SearchApi.places({
          q: q || undefined,
          category: category || undefined,
          region: region || undefined,
          honeyTips: pickedTips.length ? pickedTips : undefined,
          sort,
        });
        setResults(res?.items ?? res ?? []);
      } else {
        const res: any = await SearchApi.courses({
          q: q || undefined,
          region: region || undefined,
          themeSlug: themeSlug || undefined,
          honeyTips: pickedTips.length ? pickedTips : undefined,
          sort,
        });
        setResults(res?.items ?? res ?? []);
      }
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, [tab, q, category, region, themeSlug, pickedTips, sort]);

  useEffect(() => {
    runSearch();
  }, [tab, sort]);

  const toggleTip = (slug: string) =>
    setPickedTips((p) => (p.includes(slug) ? p.filter((s) => s !== slug) : [...p, slug]));

  const resetFilters = () => {
    setRegion(null);
    setThemeSlug(null);
    setCategory(null);
    setPickedTips([]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ paddingTop: spacing.xxl, paddingHorizontal: spacing.xl }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md }}>
          <Pressable onPress={() => router.back()} hitSlop={12}>
            <Text style={{ color: colors.text, fontSize: 22 }}>‹</Text>
          </Pressable>
          <Text style={{ color: colors.text, fontSize: 22, fontFamily: font.serif, marginLeft: spacing.md }}>
            검색
          </Text>
        </View>

        <View
          style={{
            flexDirection: 'row', alignItems: 'center',
            backgroundColor: colors.surface, borderRadius: radius.md,
            paddingHorizontal: spacing.lg, borderWidth: 1, borderColor: colors.border,
          }}
        >
          <Text style={{ color: colors.textFaint, marginRight: spacing.sm }}>🔍</Text>
          <TextInput
            value={q}
            onChangeText={setQ}
            onSubmitEditing={runSearch}
            returnKeyType="search"
            placeholder={tab === 'place' ? '장소명·#태그 (예: 센터커피)' : '#태그 검색 (예: 비오는날)'}
            placeholderTextColor={colors.textFaint}
            style={{ flex: 1, color: colors.text, paddingVertical: spacing.md, fontSize: 15 }}
          />
        </View>

        <View style={{ flexDirection: 'row', marginTop: spacing.md }}>
          {(['all', 'course', 'place'] as Tab[]).map((t) => (
            <Pressable key={t} onPress={() => setTab(t)} style={{ marginRight: spacing.lg }}>
              <Text
                style={{
                  color: tab === t ? colors.gold : colors.textFaint,
                  fontWeight: tab === t ? '700' : '400',
                  fontSize: 15,
                }}
              >
                {t === 'all' ? '전체' : t === 'course' ? '코스' : '장소'}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.md }}>
          <Pressable
            onPress={() => setSheetOpen(true)}
            style={{
              flexDirection: 'row', alignItems: 'center',
              backgroundColor: colors.surface, borderRadius: radius.pill,
              paddingHorizontal: spacing.lg, paddingVertical: spacing.sm,
              borderWidth: 1, borderColor: filterCount ? colors.gold : colors.border,
            }}
          >
            <Text style={{ color: colors.text, fontSize: 13 }}>⚙ 필터</Text>
            {filterCount > 0 && (
              <View style={{ marginLeft: 6, backgroundColor: colors.gold, borderRadius: radius.pill, minWidth: 18, height: 18, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 5 }}>
                <Text style={{ color: colors.bg, fontSize: 11, fontWeight: '700' }}>{filterCount}</Text>
              </View>
            )}
          </Pressable>

          <Pressable
            onPress={() => setSort((s) => (s === 'popular' ? 'recent' : 'popular'))}
            style={{ backgroundColor: colors.surface, borderRadius: radius.pill, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, borderWidth: 1, borderColor: colors.border }}
          >
            <Text style={{ color: colors.textDim, fontSize: 13 }}>
              정렬 · {sort === 'popular' ? '인기순' : '최신순'}
            </Text>
          </Pressable>
        </View>
      </View>

      {loading ? (
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <ActivityIndicator color={colors.gold} />
        </View>
      ) : (
        <FlatList
          style={{ flex: 1, marginTop: spacing.md }}
          contentContainerStyle={{ paddingHorizontal: spacing.xl, paddingBottom: spacing.xxl }}
          data={results}
          keyExtractor={(i: any) => i.id}
          ListEmptyComponent={
            <Text style={{ color: colors.textFaint, marginTop: spacing.xl }}>
              조건에 맞는 결과가 없어요.
            </Text>
          }
          renderItem={({ item }: any) =>
            tab === 'place' ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm, borderWidth: 1, borderColor: colors.border }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.text, fontSize: 15 }}>{item.name}</Text>
                  <Text style={{ color: colors.textFaint, fontSize: 12, marginTop: 2 }}>
                    {item.category ?? ''} {item.region ? `· ${item.region}` : ''}
                  </Text>
                </View>
                <Text style={{ color: colors.gold }}>♡</Text>
              </View>
            ) : (
              <Pressable
                onPress={() => router.push(`/course/${item.id}`)}
                style={{ backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.md, borderWidth: 1, borderColor: colors.border }}
              >
                {item.contextLabel ? <Text style={{ color: colors.clay, fontSize: 12, marginBottom: 4 }}>{item.contextLabel}</Text> : null}
                <Text style={{ color: colors.text, fontSize: 16, fontFamily: font.serif }}>{item.title}</Text>
                <Text style={{ color: colors.textFaint, fontSize: 12, marginTop: 4 }}>
                  {item.region ?? ''} · ♡ {item.saveCount ?? 0}
                </Text>
              </Pressable>
            )
          }
        />
      )}

      <Modal visible={sheetOpen} transparent animationType="slide" onRequestClose={() => setSheetOpen(false)}>
        <Pressable style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' }} onPress={() => setSheetOpen(false)} />
        <View style={{ backgroundColor: colors.surface, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, padding: spacing.xl, maxHeight: '75%' }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.lg }}>
            <Text style={{ color: colors.text, fontSize: 18, fontFamily: font.serif }}>
              필터 · {tab === 'place' ? '장소' : '코스'}
            </Text>
            <Pressable onPress={resetFilters}>
              <Text style={{ color: colors.textFaint }}>초기화</Text>
            </Pressable>
          </View>

          <ScrollView>
            {tab === 'place' && (
              <FilterGroup label="카테고리">
                {CATEGORIES.map((c) => (
                  <Chip key={c} label={c} on={category === c} onPress={() => setCategory(category === c ? null : c)} />
                ))}
              </FilterGroup>
            )}

            {tab !== 'place' && (
              <FilterGroup label="테마">
                {themes.map((t) => (
                  <Chip key={t.slug} label={t.name} on={themeSlug === t.slug} onPress={() => setThemeSlug(themeSlug === t.slug ? null : t.slug)} />
                ))}
              </FilterGroup>
            )}

            <FilterGroup label="지역">
              {regions.map((r) => (
                <Chip key={r.slug} label={r.name} on={region === r.slug} onPress={() => setRegion(region === r.slug ? null : r.slug)} />
              ))}
            </FilterGroup>

            <FilterGroup label={tab === 'place' ? '꿀팁' : '꿀팁 (역검색)'}>
              {honeyTips.map((h) => (
                <Chip key={h.slug} label={h.name} on={pickedTips.includes(h.slug)} onPress={() => toggleTip(h.slug)} />
              ))}
            </FilterGroup>
          </ScrollView>

          <Pressable
            onPress={() => { setSheetOpen(false); runSearch(); }}
            style={{ backgroundColor: colors.gold, borderRadius: radius.md, paddingVertical: spacing.md + 2, alignItems: 'center', marginTop: spacing.md }}
          >
            <Text style={{ color: colors.bg, fontWeight: '700', fontSize: 16 }}>결과 보기</Text>
          </Pressable>
        </View>
      </Modal>
    </View>
  );
}

function FilterGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={{ marginBottom: spacing.lg }}>
      <Text style={{ color: colors.textDim, fontSize: 13, marginBottom: spacing.sm }}>{label}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>{children}</View>
    </View>
  );
}

function Chip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={{
        paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
        borderRadius: radius.pill, marginRight: spacing.sm, marginBottom: spacing.sm,
        backgroundColor: on ? colors.goldSoft : 'transparent',
        borderWidth: 1, borderColor: on ? colors.gold : colors.border,
      }}
    >
      <Text style={{ color: on ? colors.gold : colors.textDim, fontSize: 13 }}>{label}</Text>
    </Pressable>
  );
}