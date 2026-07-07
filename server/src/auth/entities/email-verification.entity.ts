import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { EmailVerifyPurpose } from '../../common/enums';

// 이메일 인증코드 / 비밀번호 재설정 코드 (FR-ACC-05, FR-ACC-06)
@Entity('email_verifications')
export class EmailVerification {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index()
  @Column()
  email: string;

  @Column({ length: 6 })
  code: string;

  @Column({ type: 'enum', enum: EmailVerifyPurpose })
  purpose: EmailVerifyPurpose;

  @Column()
  expiresAt: Date;

  @Column({ default: false })
  consumed: boolean;

  @CreateDateColumn()
  createdAt: Date;
}
