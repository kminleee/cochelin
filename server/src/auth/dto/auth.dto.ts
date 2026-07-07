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

export class RegisterDto {
  @IsEmail({}, { message: '올바른 이메일 형식이 아니에요.' })
  email: string;

  @MinLength(8, { message: '비밀번호는 8자 이상이어야 해요.' })
  password: string;

  @IsString()
  @Length(2, 30)
  nickname: string;

  @IsBoolean()
  agreeTerms: boolean;

  @IsBoolean()
  agreePrivacy: boolean;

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

export class SocialLoginDto {
  @IsEnum(AuthProvider)
  provider: AuthProvider;

  @IsString()
  providerId: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  nickname?: string;
}

export class LinkSocialDto {
  @IsEnum(AuthProvider)
  provider: AuthProvider;

  @IsString()
  providerId: string;

  @IsOptional()
  @IsEmail()
  email?: string;
}