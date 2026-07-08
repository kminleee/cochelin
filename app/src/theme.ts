// 밤의 셀렉트 — 코슐랭 디자인 토큰
export const colors = {
  // 베이스: 딥 플럼 + 레이어드 서피스
  bg: '#1E1419',
  surface: '#2A1E26',
  surface2: '#362833',
  border: '#4A3A44',

  // 골드: 선택 / 권위 / CTA
  gold: '#C9A24B',
  goldSoft: 'rgba(201,162,75,0.15)',

  // 클레이: 위트와 온기 / 위치 핀
  clay: '#C9714E',

  // 세이지: 자유 해시태그 전용
  sage: '#9FBE8A',

  // 크림 텍스트 위계
  text: '#F2E9DF',
  textDim: '#C9BBAE',
  textFaint: '#8A7B70',

  danger: '#D9736A',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
};

// 명조 헤드라인(Noto Serif KR) + 본문(Gothic A1, Pretendard 계열 대체)
// _layout에서 useFonts로 로딩. 로딩 전에는 시스템 폴백.
export const font = {
  serif: 'NotoSerifKR',
  serifBold: 'NotoSerifKR_700Bold',
  body: 'GothicA1',
  bodyBold: 'GothicA1_700Bold',
};