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
  auth?: boolean; // 토큰 첨부 여부 (기본 true)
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

// ── 엔드포인트 래퍼 ──────────────────────────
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