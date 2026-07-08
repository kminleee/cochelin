import { HttpException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

export interface KakaoPlace {
  kakaoPlaceId: string;
  name: string;
  category?: string;
  categoryGroupCode?: string;
  address?: string;
  roadAddress?: string;
  phone?: string;
  placeUrl?: string;
  latitude: number;
  longitude: number;
}

@Injectable()
export class KakaoService {
  private readonly logger = new Logger('KakaoService');
  private readonly baseUrl = 'https://dapi.kakao.com/v2/local/search';

  constructor(private readonly config: ConfigService) {}

  private get key() {
    return this.config.get<string>('kakao.restApiKey');
  }

  private get headers() {
    return { Authorization: `KakaoAK ${this.key}` };
  }

  private hasRealKey() {
    const k = this.key;
    return !!k && k.length > 10 && !/[가-힣]/.test(k);
  }

  async searchKeyword(
    query: string,
    x?: number,
    y?: number,
  ): Promise<KakaoPlace[]> {
    if (!this.hasRealKey()) {
      this.logger.warn('카카오 키 없음 — 목 검색 결과 반환(개발용)');
      return this.mockSearch(query);
    }
    try {
      const params: Record<string, any> = { query, size: 15 };
      if (x && y) {
        params.x = x;
        params.y = y;
        params.sort = 'distance';
      }
      const { data } = await axios.get(`${this.baseUrl}/keyword.json`, {
        headers: this.headers,
        params,
      });
      return (data.documents || []).map((d: any) => this.map(d));
    } catch (err: any) {
      this.logger.error(
        `카카오 검색 실패: ${err?.response?.status} ${err?.message}`,
      );
      throw new HttpException(
        '장소 검색에 실패했어요. 잠시 후 다시 시도해 주세요.',
        502,
      );
    }
  }

  private mockSearch(query: string): KakaoPlace[] {
    const base = [
      { suffix: '성수점', cat: '카페', region: '성수', lat: 37.5446, lng: 127.0559 },
      { suffix: '한남점', cat: '음식점 > 카페', region: '한남', lat: 37.5344, lng: 127.0016 },
      { suffix: '연남점', cat: '음식점 > 식당', region: '연남', lat: 37.5626, lng: 126.9255 },
      { suffix: '본점', cat: '문화 > 전시', region: '성수', lat: 37.5471, lng: 127.0473 },
      { suffix: '소품샵', cat: '소매 > 소품샵', region: '성수', lat: 37.5432, lng: 127.0561 },
    ];
    return base.map((b, i) => ({
      kakaoPlaceId: `mock_${Date.now()}_${i}`,
      name: `${query} ${b.suffix}`,
      category: b.cat,
      categoryGroupCode: 'CE7',
      address: `서울 ${b.region} 일대`,
      roadAddress: `서울 ${b.region}로 ${10 + i}`,
      phone: '',
      placeUrl: '',
      region: b.region,
      latitude: b.lat,
      longitude: b.lng,
    })) as KakaoPlace[];
  }

  private map(d: any): KakaoPlace {
    return {
      kakaoPlaceId: d.id,
      name: d.place_name,
      category: d.category_name,
      categoryGroupCode: d.category_group_code,
      address: d.address_name,
      roadAddress: d.road_address_name,
      phone: d.phone,
      placeUrl: d.place_url,
      latitude: parseFloat(d.y),
      longitude: parseFloat(d.x),
    };
  }
}