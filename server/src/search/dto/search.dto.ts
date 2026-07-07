import { IsArray, IsOptional, IsString } from 'class-validator';
import { PaginationDto } from '../../common/dto/pagination.dto';

// 코스 검색 필터 (FR-SRCH-03): 지역·테마·소요시간·꿀팁(역검색). '상황' 제외.
export class SearchCourseDto extends PaginationDto {
  @IsOptional() @IsString() q?: string; // 해시태그·키워드 자유검색 (FR-SRCH-06)
  @IsOptional() @IsString() region?: string;
  @IsOptional() @IsString() themeSlug?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  honeyTips?: string[]; // slug 배열 (역검색)

  @IsOptional() @IsString() sort?: 'popular' | 'recent';
}

// 장소 검색 필터 (FR-SRCH-04): 카테고리·지역·꿀팁·(영업상태)
export class SearchPlaceQueryDto extends PaginationDto {
  @IsOptional() @IsString() q?: string;
  @IsOptional() @IsString() category?: string;
  @IsOptional() @IsString() region?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  honeyTips?: string[];

  @IsOptional() @IsString() sort?: 'popular' | 'recent';
}
