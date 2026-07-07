// 사용자 역할 (SRS §2.2 · FR-ACC-01)
export enum UserRole {
  USER = 'USER', // 일반 사용자: 발견·저장·공유
  COCHEF = 'COCHEF', // 코셰프: 인증 크리에이터, 코스 등록 권한
  MD = 'MD', // 운영자: 테마 헤드라인·에디토리얼 PICK
}

// 로그인 수단 (FR-ACC-03)
export enum AuthProvider {
  LOCAL = 'LOCAL',
  APPLE = 'APPLE',
  KAKAO = 'KAKAO',
  NAVER = 'NAVER',
  GOOGLE = 'GOOGLE',
}

// 코스 타입 (FR-CRS-01)
export enum CourseType {
  POST = 'POST', // 게시글형(블로그식)
  REELS = 'REELS', // 릴스형(세로 ≤30초 영상)
}

// 공개 상태 (FR-EDT-08)
export enum Visibility {
  PUBLIC = 'PUBLIC',
  PRIVATE = 'PRIVATE',
  DRAFT = 'DRAFT', // 임시저장
}

// 찜/조회 대상 타입 — 2층 구조(코스/장소) (FR-SAVE-02)
export enum TargetType {
  COURSE = 'COURSE',
  PLACE = 'PLACE',
}

// 이메일 인증 목적 (FR-ACC-05 / FR-ACC-06)
export enum EmailVerifyPurpose {
  SIGNUP = 'SIGNUP',
  RESET = 'RESET',
}
