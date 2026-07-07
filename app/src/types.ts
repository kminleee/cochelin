export type UserRole = 'USER' | 'COCHEF' | 'MD';
export type AuthProvider = 'LOCAL' | 'APPLE' | 'KAKAO' | 'NAVER' | 'GOOGLE';

export interface User {
  id: string;
  primaryEmail?: string | null;
  nickname: string;
  role: UserRole;
  preferences?: string[] | null;
  avatarUrl?: string | null;
  bio?: string | null;
}

export interface Place {
  id: string;
  kakaoPlaceId?: string;
  name: string;
  category?: string;
  region?: string;
  address?: string;
  lat?: number;
  lng?: number;
  saveCount?: number;
}

export interface CoursePlace {
  id: string;
  sortOrder: number;
  description?: string;
  place: Place;
}

export interface Course {
  id: string;
  type: 'POST' | 'REELS';
  title: string;
  summary?: string;
  body?: string;
  contextLabel?: string;
  region?: string;
  themeSlug?: string;
  coverImageUrl?: string;
  saveCount?: number;
  viewCount?: number;
  author?: { id: string; nickname: string; role: UserRole; avatarUrl?: string | null };
  coursePlaces?: CoursePlace[];
}

export interface HomeFeed {
  mainPhrase: string;
  weeklyPopular: { courses: Course[]; places: Place[] };
  mdPick: Course[];
  cochefPick: Course[];
}
