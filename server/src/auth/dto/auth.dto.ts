import {
  IsBoolean,
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  Length,
  MinLength,
} from 'class-validator';
import { AuthProvider, EmailVerifyPurpose } from '../../common/enums';

// 로컬 회원가입 (FR-ACC-04)
export class RegisterDto {
  @IsEmail({}, { message: '올바른 이메일 형식이 아니에요.' })
  email: string;

  @MinLength(8, { message: '비밀번호는 8자 이상이어야 해요.' })
  password: string;

  @IsString()
  @Length(2, 30)
  nickname: string;

  // 필수 약관 동의 (이용약관·개인정보)
  @IsBoolean()
  agreeTerms: boolean;

  @IsBoolean()
  agreePrivacy: boolean;

  // 선택: 마케팅 수신
  @IsOptional()
  @IsBoolean()
  marketingConsent?: boolean;
}

export class LoginDto {
  @IsEmail()
  email: string;

  @IsString()
  password: string;
}

// 이메일 인증코드 확인 (FR-ACC-05)
export class VerifyEmailDto {
  @IsEmail()
  email: string;

  @IsString()
  @Length(6, 6)
  code: string;
}

export class ResendCodeDto {
  @IsEmail()
  email: string;

  @IsEnum(EmailVerifyPurpose)
  purpose: EmailVerifyPurpose;
}

// 비밀번호 찾기 (FR-ACC-06)
export class ForgotPasswordDto {
  @IsEmail()
  email: string;
}

export class ResetPasswordDto {
  @IsEmail()
  email: string;

  @IsString()
  @Length(6, 6)
  code: string;

  @MinLength(8)
  newPassword: string;
}

// 소셜 로그인 (Apple·카카오·네이버·구글) (FR-ACC-03)
// 클라이언트가 소셜 SDK로 받은 토큰/프로필을 서버로 전달하는 단순화 형태.
export class SocialLoginDto {
  @IsEnum(AuthProvider)
  provider: AuthProvider;

  @IsString()
  providerId: string;

  @IsEmail()
  email: string;

  @IsOptional()
  @IsString()
  nickname?: string;
}
