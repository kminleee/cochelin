import {
  IsArray,
  IsOptional,
  IsString,
  IsUrl,
  Length,
} from 'class-validator';

// 온보딩 취향 시드 (이미지 카드 선택 결과) — FR-ONB-01/02
// 동네(지역) 선택은 온보딩에서 제외 (FR-ONB-03)
export class OnboardingDto {
  @IsArray()
  @IsString({ each: true })
  preferences: string[];
}

export class UpdateProfileDto {
  @IsOptional()
  @IsString()
  @Length(2, 30)
  nickname?: string;

  @IsOptional()
  @IsString()
  bio?: string;

  @IsOptional()
  @IsUrl()
  avatarUrl?: string;

  // 코셰프 채널 링크 (MON-02)
  @IsOptional()
  @IsUrl()
  instagramUrl?: string;

  @IsOptional()
  @IsUrl()
  blogUrl?: string;

  @IsOptional()
  @IsUrl()
  youtubeUrl?: string;
}
