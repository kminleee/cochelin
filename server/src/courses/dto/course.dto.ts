import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
} from 'class-validator';
import { CourseType, Visibility } from '../../common/enums';
import { UpsertPlaceDto } from '../../places/dto/place.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';

// 코스 내 장소 블록
export class CoursePlaceInputDto {
  // 이미 저장된 장소면 placeId, 새 카카오 장소면 place 로 스냅샷 저장
  @IsOptional()
  @IsUUID()
  placeId?: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => UpsertPlaceDto)
  place?: UpsertPlaceDto;

  @IsInt()
  sortOrder: number;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  honeyTipSlugs?: string[];
}

// 코스 작성/게시 (코셰프·MD 전용) — FR-EDT-*
export class CreateCourseDto {
  @IsString()
  title: string;

  @IsEnum(CourseType)
  type: CourseType;

  @IsOptional() @IsString() body?: string;
  @IsOptional() @IsString() summary?: string;
  @IsOptional() @IsString() contextLabel?: string;
  @IsOptional() @IsString() region?: string;
  @IsOptional() @IsString() themeSlug?: string;
  @IsOptional() @IsString() coverImageUrl?: string;
  @IsOptional() @IsString() videoUrl?: string;

  @IsOptional()
  @IsEnum(Visibility)
  visibility?: Visibility;

  // 코스는 최소 2개 장소 포함 (FR-EDT-08)
  @IsArray()
  @ArrayMinSize(2, { message: '코스에는 장소가 최소 2곳 필요해요.' })
  @ValidateNested({ each: true })
  @Type(() => CoursePlaceInputDto)
  places: CoursePlaceInputDto[];

  // 코스 단위 꿀팁 slug (역검색용)
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  honeyTipSlugs?: string[];

  // 자유 해시태그
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  hashtags?: string[];
}

export class UpdateCourseDto {
  @IsOptional() @IsString() title?: string;
  @IsOptional() @IsString() body?: string;
  @IsOptional() @IsString() summary?: string;
  @IsOptional() @IsString() contextLabel?: string;
  @IsOptional() @IsString() region?: string;
  @IsOptional() @IsString() themeSlug?: string;
  @IsOptional() @IsString() coverImageUrl?: string;
  @IsOptional() @IsString() videoUrl?: string;

  @IsOptional()
  @IsEnum(Visibility)
  visibility?: Visibility;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CoursePlaceInputDto)
  places?: CoursePlaceInputDto[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  honeyTipSlugs?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  hashtags?: string[];
}

// 코스 목록 조회 필터
export class QueryCourseDto extends PaginationDto {
  @IsOptional() @IsString() region?: string;
  @IsOptional() @IsString() themeSlug?: string;
  @IsOptional() @IsEnum(CourseType) type?: CourseType;
  @IsOptional() @IsString() authorId?: string;

  // 인기순 / 최신순
  @IsOptional() @IsString() sort?: 'popular' | 'recent';
}
