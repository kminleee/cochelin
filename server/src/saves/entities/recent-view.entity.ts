import {
  Column,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { TargetType } from '../../common/enums';

// 최근 본 코스·장소 (FR-DSC-04, FR-SAVE-03)
@Entity('recent_views')
@Index(['userId', 'targetType', 'targetId'], { unique: true })
export class RecentView {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index()
  @Column()
  userId: string;

  @Column({ type: 'enum', enum: TargetType })
  targetType: TargetType;

  @Column()
  targetId: string;

  @UpdateDateColumn()
  viewedAt: Date;
}
