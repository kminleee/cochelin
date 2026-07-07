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

// 카카오 로컬 API 단독 소스 (DR-01)
// https://dapi.kakao.com/v2/local/search/keyword.json
@Injectable()
export class KakaoService {
  private readonly logger = new Logger('KakaoService');
  private readonly baseUrl = 'https://dapi.kakao.com/v2/local/search';

  constructor(private readonly config: ConfigService) {}

  private get headers() {
    const key = this.config.get<string>('kakao.restApiKey');
    return { Authorization: `KakaoAK ${key}` };
  }

  async searchKeyword(
    query: string,
    x?: number,
    y?: number,
  ): Promise<KakaoPlace[]> {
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
