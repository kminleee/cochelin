import { Type } from 'class-transformer';
import {
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

// 카카오맵 키워드 검색 (에디터 장소 추가 시 사용) — FR-EDT-06
export class SearchPlaceDto {
  @IsString()
  query: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  x?: number; // 경도(중심)

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  y?: number; // 위도(중심)
}

// 카카오 검색 결과를 우리 DB 장소로 스냅샷 저장/확보
export class UpsertPlaceDto {
  @IsString()
  kakaoPlaceId: string;

  @IsString()
  name: string;

  @IsOptional() @IsString() category?: string;
  @IsOptional() @IsString() categoryGroupCode?: string;
  @IsOptional() @IsString() address?: string;
  @IsOptional() @IsString() roadAddress?: string;
  @IsOptional() @IsString() phone?: string;
  @IsOptional() @IsString() placeUrl?: string;
  @IsOptional() @IsString() region?: string;

  @Type(() => Number)
  @IsNumber()
  latitude: number;

  @Type(() => Number)
  @IsNumber()
  longitude: number;
}
