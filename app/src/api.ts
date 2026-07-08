import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { API_URL } from './config';

const TOKEN_KEY = 'cochelin_access_token';
const isWeb = Platform.OS === 'web';

export async function getToken(): Promise<string | null> {
  try {
    if (isWeb) return globalThis.localStorage?.getItem(TOKEN_KEY) ?? null;
    return await SecureStore.getItemAsync(TOKEN_KEY);
  } catch {
    return null;
  }
}
export async function setToken(token: string) {
  try {
    if (isWeb) {
      globalThis.localStorage?.setItem(TOKEN_KEY, token);
      return;
    }
    await SecureStore.setItemAsync(TOKEN_KEY, token);
  } catch {}
}
export async function clearToken() {
  try {
    if (isWeb) {
      globalThis.localStorage?.removeItem(TOKEN_KEY);
      return;
    }
    await SecureStore.deleteItemAsync(TOKEN_KEY);
  } catch {}
}

type Options = {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: any;
  auth?: boolean;
};

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function api<T = any>(path: string, opts: Options = {}): Promise<T> {
  const { method = 'GET', body, auth = true } = opts;
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (auth) {
    const token = await getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const url = `${API_URL}${path}`;
  console.log('[API] →', method, url);

  let res: Response;
  try {
    res = await fetch(url, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (e: any) {
    console.log('[API] ✗ 네트워크 실패:', url, e?.message);
    throw new ApiError(0, `서버에 연결할 수 없어요.\n주소: ${url}\n(${e?.message ?? 'network error'})`);
  }

  const text = await res.text();
  const data = text ? JSON.parse(text) : null;

  if (!res.ok) {
    const msg = Array.isArray(data?.message)
      ? data.message.join('\n')
      : data?.message ?? `요청 실패 (${res.status})`;
    throw new ApiError(res.status, msg);
  }
  return data as T;
}

export const AuthApi = {
  register: (b: {
    email: string;
    password: string;
    nickname: string;
    agreeTerms: boolean;
    agreePrivacy: boolean;
    marketingConsent?: boolean;
  }) => api('/auth/register', { method: 'POST', body: b, auth: false }),

  verifyEmail: (b: { email: string; code: string }) =>
    api('/auth/verify-email', { method: 'POST', body: b, auth: false }),

  login: (b: { email: string; password: string }) =>
    api('/auth/login', { method: 'POST', body: b, auth: false }),

  social: (b: { provider: string; providerId: string; email?: string; nickname?: string }) =>
    api('/auth/social', { method: 'POST', body: b, auth: false }),

  identities: () => api('/auth/identities'),
};

export const UsersApi = {
  me: () => api('/users/me'),
  onboarding: (preferences: string[]) =>
    api('/users/me/onboarding', { method: 'POST', body: { preferences } }),
};

export const DiscoverApi = {
  home: () => api('/discover/home', { auth: false }),
  cochefPick: () => api('/discover/cochef-pick', { auth: false }),
};

export const CoursesApi = {
  detail: (id: string) => api(`/courses/${id}`, { auth: false }),
  create: (body: any) => api('/courses', { method: 'POST', body }),
};

export const PlacesApi = {
  search: (query: string) =>
    api(`/places/search?query=${encodeURIComponent(query)}`),
  detail: (id: string) => api(`/places/${id}`, { auth: false }),
  courses: (placeId: string) => api(`/courses/by-place/${placeId}`, { auth: false }),
};

export const SavesApi = {
  list: (tab: 'all' | 'course' | 'place' = 'all') => api(`/saves?tab=${tab}`),
  toggle: (targetType: 'COURSE' | 'PLACE', targetId: string) =>
    api(`/saves/${targetType}/${targetId}`, { method: 'POST' }),
};

export const TaxonomyApi = {
  regions: () => api('/taxonomy/regions', { auth: false }),
  themes: () => api('/taxonomy/themes', { auth: false }),
};

export const RecommendApi = {
  nearby: (p: { lat?: number; lng?: number; region?: string }) => {
    const qs = new URLSearchParams();
    if (p.lat != null) qs.append('lat', String(p.lat));
    if (p.lng != null) qs.append('lng', String(p.lng));
    if (p.region) qs.append('region', p.region);
    return api(`/recommend?${qs.toString()}`, { auth: false });
  },
};

export const SearchApi = {
  courses: (p: {
    q?: string;
    region?: string;
    themeSlug?: string;
    honeyTips?: string[];
    sort?: 'popular' | 'recent';
  }) => {
    const qs = new URLSearchParams();
    if (p.q) qs.append('q', p.q);
    if (p.region) qs.append('region', p.region);
    if (p.themeSlug) qs.append('themeSlug', p.themeSlug);
    (p.honeyTips ?? []).forEach((t) => qs.append('honeyTips', t));
    if (p.sort) qs.append('sort', p.sort);
    return api(`/search/courses?${qs.toString()}`, { auth: false });
  },
  places: (p: {
    q?: string;
    category?: string;
    region?: string;
    honeyTips?: string[];
    sort?: 'popular' | 'recent';
  }) => {
    const qs = new URLSearchParams();
    if (p.q) qs.append('q', p.q);
    if (p.category) qs.append('category', p.category);
    if (p.region) qs.append('region', p.region);
    (p.honeyTips ?? []).forEach((t) => qs.append('honeyTips', t));
    if (p.sort) qs.append('sort', p.sort);
    return api(`/search/places?${qs.toString()}`, { auth: false });
  },
};

export const TagsApi = {
  honeyTips: () => api('/tags/honey-tips', { auth: false }),
};

export const IdentitiesApi = {
  list: () => api('/auth/identities'),
  link: (b: { provider: string; providerId: string; email?: string }) =>
    api('/auth/link', { method: 'POST', body: b }),
  unlink: (identityId: string) =>
    api(`/auth/identities/${identityId}`, { method: 'DELETE' }),
};