import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinTable,
  ManyToMany,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { HoneyTipTag } from '../../tags/entities/honey-tip-tag.entity';
import { CoursePlace } from '../../courses/entities/course-place.entity';

// 장소 — 카카오맵 API 단독 소스, 좌표 스냅샷 보관 (DR-01, DR-02)
// 외부 API 미제공 데이터(평점·예산)는 구조화 필드로 두지 않는다 (DR-03, NG-01/NG-04)
@Entity('places')
export class Place {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // 카카오 장소 ID — 동일 장소 중복 저장 방지
  @Index({ unique: true })
  @Column()
  kakaoPlaceId: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  category?: string; // 카카오 category_name

  @Column({ nullable: true })
  categoryGroupCode?: string; // 카카오 category_group_code (CE7=카페 등)

  @Column({ nullable: true })
  address?: string;

  @Column({ nullable: true })
  roadAddress?: string;

  @Column({ nullable: true })
  phone?: string;

  @Column({ nullable: true })
  placeUrl?: string;

  // 좌표 스냅샷 (저장 시점 값)
  @Column({ type: 'decimal', precision: 10, scale: 7 })
  latitude: number;

  @Column({ type: 'decimal', precision: 10, scale: 7 })
  longitude: number;

  // 내부 정렬/필터용 지역 라벨
  @Index()
  @Column({ nullable: true })
  region?: string;

  // 자체 수집 시그널 (DR-05)
  @Column({ default: 0 })
  viewCount: number;

  @Column({ default: 0 })
  saveCount: number;

  // 장소 검색 필터용 꿀팁 (FR-SRCH-04)
  @ManyToMany(() => HoneyTipTag, { cascade: false })
  @JoinTable({
    name: 'place_honey_tips',
    joinColumn: { name: 'placeId', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'honeyTipTagId', referencedColumnName: 'id' },
  })
  honeyTips: HoneyTipTag[];

  @OneToMany(() => CoursePlace, (cp) => cp.place)
  coursePlaces: CoursePlace[];

  @CreateDateColumn()
  createdAt: Date;
}
