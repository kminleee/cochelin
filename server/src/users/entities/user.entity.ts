import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { UserRole } from '../../common/enums';
import { Course } from '../../courses/entities/course.entity';
import { AuthIdentity } from '../../auth/entities/auth-identity.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index('uq_user_primary_email', { unique: true })
  @Column({ type: 'varchar', length: 255, nullable: true })
  primaryEmail?: string | null;

  @Column({ length: 30 })
  nickname: string;

  @Column({ type: 'enum', enum: UserRole, default: UserRole.USER })
  role: UserRole;

  @Column({ type: 'json', nullable: true })
  preferences?: string[] | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  avatarUrl?: string | null;

  @Column({ type: 'text', nullable: true })
  bio?: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  instagramUrl?: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  blogUrl?: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  youtubeUrl?: string | null;

  @Column({ default: false })
  marketingConsent: boolean;

  @OneToMany(() => AuthIdentity, (identity) => identity.user)
  identities: AuthIdentity[];

  @OneToMany(() => Course, (course) => course.author)
  courses: Course[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}