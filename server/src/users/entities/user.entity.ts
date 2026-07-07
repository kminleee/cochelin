import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { AuthProvider, UserRole } from '../../common/enums';
import { Course } from '../../courses/entities/course.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index({ unique: true })
  @Column()
  email: string;

  // 소셜 로그인 사용자는 비밀번호가 없을 수 있음
  @Column({ type: 'varchar', length: 255, nullable: true, select: false })
  passwordHash?: string | null;

  @Column({ length: 30 })
  nickname: string;

  @Column({ type: 'enum', enum: UserRole, default: UserRole.USER })
  role: UserRole;

  @Column({ type: 'enum', enum: AuthProvider, default: AuthProvider.LOCAL })
  provider: AuthProvider;

  @Column({ type: 'varchar', length: 255, nullable: true })
  providerId?: string | null;

  @Column({ default: false })
  emailVerified: boolean;

  // 온보딩 취향 시드 (이미지 카드 선택 결과) — FR-ONB-01/02
  @Column({ type: 'json', nullable: true })
  preferences?: string[] | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  avatarUrl?: string | null;

  @Column({ type: 'text', nullable: true })
  bio?: string | null;

  // 코셰프 본인 채널 환류 링크 (MON-02)
  @Column({ type: 'varchar', length: 500, nullable: true })
  instagramUrl?: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  blogUrl?: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  youtubeUrl?: string | null;

  @Column({ default: false })
  marketingConsent: boolean;

  @OneToMany(() => Course, (course) => course.author)
  courses: Course[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}