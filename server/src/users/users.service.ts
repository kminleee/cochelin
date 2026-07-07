import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { UserRole } from '../common/enums';
import { OnboardingDto, UpdateProfileDto } from './dto/user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly repo: Repository<User>,
  ) {}

  create(data: Partial<User>): Promise<User> {
    const user = this.repo.create(data);
    return this.repo.save(user);
  }

  findById(id: string): Promise<User | null> {
    return this.repo.findOne({ where: { id } });
  }

  findByEmail(email: string): Promise<User | null> {
    return this.repo.findOne({ where: { email } });
  }

  // 비밀번호 검증 등 인증 목적: passwordHash 포함해서 조회
  findByEmailWithPassword(email: string): Promise<User | null> {
    return this.repo
      .createQueryBuilder('u')
      .addSelect('u.passwordHash')
      .where('u.email = :email', { email })
      .getOne();
  }

  async getPublicProfile(id: string): Promise<User> {
    const user = await this.findById(id);
    if (!user) throw new NotFoundException('사용자를 찾을 수 없어요.');
    return user;
  }

  save(user: User): Promise<User> {
    return this.repo.save(user);
  }

  // 온보딩 취향 저장 (FR-ONB-01)
  async setPreferences(id: string, dto: OnboardingDto): Promise<User> {
    const user = await this.getPublicProfile(id);
    user.preferences = dto.preferences;
    return this.repo.save(user);
  }

  async updateProfile(id: string, dto: UpdateProfileDto): Promise<User> {
    const user = await this.getPublicProfile(id);
    Object.assign(user, dto);
    return this.repo.save(user);
  }

  // 코셰프 승격 (실서비스에선 MD 심사 후. FR-ACC-07 v1.5)
  async setRole(actingUser: User, targetId: string, role: UserRole) {
    if (actingUser.role !== UserRole.MD) {
      throw new ForbiddenException('역할 변경은 MD만 가능해요.');
    }
    const user = await this.getPublicProfile(targetId);
    user.role = role;
    return this.repo.save(user);
  }
}
