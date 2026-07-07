import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { LessThan, Repository } from 'typeorm';
import { UsersService } from '../users/users.service';
import { User } from '../users/entities/user.entity';
import { EmailVerification } from './entities/email-verification.entity';
import { AuthProvider, EmailVerifyPurpose, UserRole } from '../common/enums';
import {
  ForgotPasswordDto,
  LoginDto,
  RegisterDto,
  ResetPasswordDto,
  SocialLoginDto,
  VerifyEmailDto,
} from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    @InjectRepository(EmailVerification)
    private readonly verifyRepo: Repository<EmailVerification>,
  ) {}

  // ── 토큰 발급 ─────────────────────────────
  private sign(user: User) {
    const payload = { sub: user.id, email: user.email, role: user.role };
    return {
      accessToken: this.jwt.sign(payload),
      user: this.serialize(user),
    };
  }

  private serialize(user: User) {
    const { passwordHash, ...rest } = user;
    return rest;
  }

  // ── 로컬 회원가입 (FR-ACC-04) ──────────────
  async register(dto: RegisterDto) {
    if (!dto.agreeTerms || !dto.agreePrivacy) {
      throw new BadRequestException('필수 약관에 동의해야 가입할 수 있어요.');
    }
    const existing = await this.usersService.findByEmail(dto.email);
    if (existing) throw new ConflictException('이미 가입된 이메일이에요.');

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.usersService.create({
      email: dto.email,
      passwordHash,
      nickname: dto.nickname,
      provider: AuthProvider.LOCAL,
      role: UserRole.USER,
      marketingConsent: dto.marketingConsent ?? false,
      emailVerified: false,
    });

    // 가입 직후 인증코드 발송 (FR-ACC-05)
    const code = await this.issueCode(dto.email, EmailVerifyPurpose.SIGNUP);
    return {
      message: '가입 완료. 이메일로 보낸 인증코드를 확인해 주세요.',
      // 개발 편의: 실제 서비스에선 메일로만 전달하고 응답에 노출하지 않음
      devCode: this.config.get('env') === 'production' ? undefined : code,
      userId: user.id,
    };
  }

  // 이메일 중복 확인
  async checkEmail(email: string) {
    const existing = await this.usersService.findByEmail(email);
    return { available: !existing };
  }

  // ── 이메일 인증코드 발급/확인 ──────────────
  private async issueCode(email: string, purpose: EmailVerifyPurpose) {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10분
    await this.verifyRepo.save(
      this.verifyRepo.create({ email, code, purpose, expiresAt }),
    );
    // TODO: 실제 메일 발송 연동 (SES/SMTP 등)
    return code;
  }

  async resendCode(email: string, purpose: EmailVerifyPurpose) {
    const code = await this.issueCode(email, purpose);
    return {
      message: '인증코드를 다시 보냈어요.',
      devCode: this.config.get('env') === 'production' ? undefined : code,
    };
  }

  private async consumeCode(
    email: string,
    code: string,
    purpose: EmailVerifyPurpose,
  ) {
    const record = await this.verifyRepo.findOne({
      where: { email, code, purpose, consumed: false },
      order: { createdAt: 'DESC' },
    });
    if (!record) throw new BadRequestException('인증코드가 올바르지 않아요.');
    if (record.expiresAt < new Date()) {
      throw new BadRequestException('인증코드가 만료됐어요. 다시 요청해 주세요.');
    }
    record.consumed = true;
    await this.verifyRepo.save(record);
  }

  async verifyEmail(dto: VerifyEmailDto) {
    await this.consumeCode(dto.email, dto.code, EmailVerifyPurpose.SIGNUP);
    const user = await this.usersService.findByEmail(dto.email);
    if (!user) throw new BadRequestException('가입 정보를 찾을 수 없어요.');
    user.emailVerified = true;
    await this.usersService.save(user);
    // 인증 완료 → 온보딩으로 이동 (FR-ACC-05), 바로 로그인 토큰 발급
    return this.sign(user);
  }

  // ── 로컬 로그인 ───────────────────────────
  async login(dto: LoginDto) {
    const user = await this.usersService.findByEmailWithPassword(dto.email);
    if (!user || !user.passwordHash) {
      throw new UnauthorizedException('이메일 또는 비밀번호가 맞지 않아요.');
    }
    const ok = await bcrypt.compare(dto.password, user.passwordHash);
    if (!ok) {
      throw new UnauthorizedException('이메일 또는 비밀번호가 맞지 않아요.');
    }
    if (!user.emailVerified) {
      throw new UnauthorizedException('이메일 인증 후 로그인할 수 있어요.');
    }
    return this.sign(user);
  }

  // ── 비밀번호 찾기 (FR-ACC-06) ──────────────
  async forgotPassword(dto: ForgotPasswordDto) {
    const user = await this.usersService.findByEmail(dto.email);
    // 계정 존재 여부를 노출하지 않도록 항상 동일 응답
    if (user) {
      const code = await this.issueCode(dto.email, EmailVerifyPurpose.RESET);
      return {
        message: '재설정 코드를 보냈어요.',
        devCode: this.config.get('env') === 'production' ? undefined : code,
      };
    }
    return { message: '재설정 코드를 보냈어요.' };
  }

  async resetPassword(dto: ResetPasswordDto) {
    await this.consumeCode(dto.email, dto.code, EmailVerifyPurpose.RESET);
    const user = await this.usersService.findByEmail(dto.email);
    if (!user) throw new BadRequestException('가입 정보를 찾을 수 없어요.');
    user.passwordHash = await bcrypt.hash(dto.newPassword, 10);
    await this.usersService.save(user);
    return { message: '비밀번호를 변경했어요. 새 비밀번호로 로그인해 주세요.' };
  }

  // ── 소셜 로그인 (FR-ACC-03) ────────────────
  async socialLogin(dto: SocialLoginDto) {
    let user = await this.usersService.findByEmail(dto.email);
    if (!user) {
      user = await this.usersService.create({
        email: dto.email,
        nickname: dto.nickname || dto.email.split('@')[0],
        provider: dto.provider,
        providerId: dto.providerId,
        role: UserRole.USER,
        emailVerified: true, // 소셜은 이메일 인증 완료로 간주
      });
    }
    return this.sign(user);
  }

  // 만료된 인증코드 정리 (선택적 유지보수)
  async cleanupExpiredCodes() {
    await this.verifyRepo.delete({ expiresAt: LessThan(new Date()) });
  }
}
