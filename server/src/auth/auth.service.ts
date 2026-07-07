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
import { AuthIdentity } from './entities/auth-identity.entity';
import { EmailVerification } from './entities/email-verification.entity';
import { AuthProvider, EmailVerifyPurpose, UserRole } from '../common/enums';
import {
  ForgotPasswordDto,
  LinkSocialDto,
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
    @InjectRepository(AuthIdentity)
    private readonly identityRepo: Repository<AuthIdentity>,
    @InjectRepository(EmailVerification)
    private readonly verifyRepo: Repository<EmailVerification>,
  ) {}

  private sign(user: User) {
    const payload = { sub: user.id, email: user.primaryEmail, role: user.role };
    return {
      accessToken: this.jwt.sign(payload),
      user,
    };
  }

  private isProd() {
    return this.config.get('env') === 'production';
  }

  private findLocalIdentity(email: string, withPassword = false) {
    const qb = this.identityRepo
      .createQueryBuilder('i')
      .where('i.provider = :p', { p: AuthProvider.LOCAL })
      .andWhere('i.email = :email', { email });
    if (withPassword) qb.addSelect('i.passwordHash');
    return qb.getOne();
  }

  async register(dto: RegisterDto) {
    if (!dto.agreeTerms || !dto.agreePrivacy) {
      throw new BadRequestException('필수 약관에 동의해야 가입할 수 있어요.');
    }
    const existing = await this.findLocalIdentity(dto.email);
    if (existing) throw new ConflictException('이미 가입된 이메일이에요.');

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.usersService.create({
      primaryEmail: dto.email,
      nickname: dto.nickname,
      role: UserRole.USER,
      marketingConsent: dto.marketingConsent ?? false,
    });
    await this.identityRepo.save(
      this.identityRepo.create({
        userId: user.id,
        provider: AuthProvider.LOCAL,
        email: dto.email,
        passwordHash,
        emailVerified: false,
      }),
    );

    const code = await this.issueCode(dto.email, EmailVerifyPurpose.SIGNUP);
    return {
      message: '가입 완료. 이메일로 보낸 인증코드를 확인해 주세요.',
      devCode: this.isProd() ? undefined : code,
      userId: user.id,
    };
  }

  async checkEmail(email: string) {
    const existing = await this.findLocalIdentity(email);
    return { available: !existing };
  }

  private async issueCode(email: string, purpose: EmailVerifyPurpose) {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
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
      devCode: this.isProd() ? undefined : code,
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
    const identity = await this.findLocalIdentity(dto.email);
    if (!identity) throw new BadRequestException('가입 정보를 찾을 수 없어요.');
    identity.emailVerified = true;
    await this.identityRepo.save(identity);
    const user = await this.usersService.findById(identity.userId);
    if (!user) throw new BadRequestException('가입 정보를 찾을 수 없어요.');
    return this.sign(user);
  }

  async login(dto: LoginDto) {
    const identity = await this.findLocalIdentity(dto.email, true);
    if (!identity || !identity.passwordHash) {
      throw new UnauthorizedException('이메일 또는 비밀번호가 맞지 않아요.');
    }
    const ok = await bcrypt.compare(dto.password, identity.passwordHash);
    if (!ok) {
      throw new UnauthorizedException('이메일 또는 비밀번호가 맞지 않아요.');
    }
    if (!identity.emailVerified) {
      throw new UnauthorizedException('이메일 인증 후 로그인할 수 있어요.');
    }
    const user = await this.usersService.findById(identity.userId);
    if (!user) throw new UnauthorizedException('가입 정보를 찾을 수 없어요.');
    return this.sign(user);
  }

  async forgotPassword(dto: ForgotPasswordDto) {
    const identity = await this.findLocalIdentity(dto.email);
    if (identity) {
      const code = await this.issueCode(dto.email, EmailVerifyPurpose.RESET);
      return {
        message: '재설정 코드를 보냈어요.',
        devCode: this.isProd() ? undefined : code,
      };
    }
    return { message: '재설정 코드를 보냈어요.' };
  }

  async resetPassword(dto: ResetPasswordDto) {
    await this.consumeCode(dto.email, dto.code, EmailVerifyPurpose.RESET);
    const identity = await this.findLocalIdentity(dto.email);
    if (!identity) throw new BadRequestException('가입 정보를 찾을 수 없어요.');
    identity.passwordHash = await bcrypt.hash(dto.newPassword, 10);
    await this.identityRepo.save(identity);
    return { message: '비밀번호를 변경했어요. 새 비밀번호로 로그인해 주세요.' };
  }

  async socialLogin(dto: SocialLoginDto) {
    if (dto.provider === AuthProvider.LOCAL) {
      throw new BadRequestException('소셜 로그인 provider가 아니에요.');
    }
    let identity = await this.identityRepo.findOne({
      where: { provider: dto.provider, providerId: dto.providerId },
    });

    if (identity) {
      const user = await this.usersService.findById(identity.userId);
      if (!user) throw new UnauthorizedException('가입 정보를 찾을 수 없어요.');
      return this.sign(user);
    }

    const user = await this.usersService.create({
      primaryEmail: dto.email ?? null,
      nickname: dto.nickname || dto.email?.split('@')[0] || '코슐랭러',
      role: UserRole.USER,
    });
    identity = await this.identityRepo.save(
      this.identityRepo.create({
        userId: user.id,
        provider: dto.provider,
        providerId: dto.providerId,
        email: dto.email ?? null,
        emailVerified: true,
      }),
    );
    return this.sign(user);
  }

  async linkSocial(user: User, dto: LinkSocialDto) {
    if (dto.provider === AuthProvider.LOCAL) {
      throw new BadRequestException('소셜 provider만 연결할 수 있어요.');
    }
    const existing = await this.identityRepo.findOne({
      where: { provider: dto.provider, providerId: dto.providerId },
    });
    if (existing) {
      if (existing.userId === user.id) {
        return this.listIdentities(user.id);
      }
      throw new ConflictException('이 소셜 계정은 이미 다른 계정에 연결돼 있어요.');
    }
    await this.identityRepo.save(
      this.identityRepo.create({
        userId: user.id,
        provider: dto.provider,
        providerId: dto.providerId,
        email: dto.email ?? null,
        emailVerified: true,
      }),
    );
    if (!user.primaryEmail && dto.email) {
      user.primaryEmail = dto.email;
      await this.usersService.save(user);
    }
    return this.listIdentities(user.id);
  }

  async unlinkIdentity(user: User, identityId: string) {
    const identities = await this.identityRepo.find({
      where: { userId: user.id },
    });
    const target = identities.find((i) => i.id === identityId);
    if (!target) throw new BadRequestException('연결된 수단을 찾을 수 없어요.');
    if (identities.length <= 1) {
      throw new BadRequestException(
        '마지막 로그인 수단은 해제할 수 없어요. 다른 수단을 먼저 연결해 주세요.',
      );
    }
    await this.identityRepo.delete({ id: target.id });
    return this.listIdentities(user.id);
  }

  async listIdentities(userId: string) {
    const identities = await this.identityRepo.find({
      where: { userId },
      order: { createdAt: 'ASC' },
    });
    return {
      identities: identities.map((i) => ({
        id: i.id,
        provider: i.provider,
        email: i.email,
        emailVerified: i.emailVerified,
        createdAt: i.createdAt,
      })),
    };
  }

  async cleanupExpiredCodes() {
    await this.verifyRepo.delete({ expiresAt: LessThan(new Date()) });
  }
}