import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { TargetType } from '../../common/enums';

// 찜 = 저장 = 좋아요, 단일 하트 액션 (FR-SAVE-01)
// 2층 구조: 코스 전체 / 개별 장소 (FR-SAVE-02)
// 저장 시점 좌표 스냅샷 (FR-SAVE-05, DR-02)
@Entity('saves')
@Index(['userId', 'targetType', 'targetId'], { unique: true })
export class Save {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index()
  @Column()
  userId: string;

  @Column({ type: 'enum', enum: TargetType })
  targetType: TargetType;

  @Column()
  targetId: string;

  // 좌표 스냅샷 (장소 저장 시)
  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  snapshotLat?: number;

  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  snapshotLng?: number;

  @Column({ nullable: true })
  snapshotRegion?: string;

  @CreateDateColumn()
  createdAt: Date;
}
