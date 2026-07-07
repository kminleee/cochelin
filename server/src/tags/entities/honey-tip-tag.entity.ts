import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

// 구조화 꿀팁 태그 — 사전 정의된 폐쇄 집합, 검색 필터 연동 (DR-08, FR-SRCH-05)
// 예: 콘센트 · 주차 · 웨이팅 · 조용함 · 사진맛집 · 반려동물
@Entity('honey_tip_tags')
export class HoneyTipTag {
  @PrimaryGeneratedColumn()
  id: number;

  @Index({ unique: true })
  @Column({ length: 40 })
  slug: string; // 예: 'outlet', 'parking'

  @Column({ length: 40 })
  name: string; // 예: '콘센트', '주차'

  @Column({ length: 20, nullable: true })
  category?: string; // 예: '편의', '환경'

  @Column({ default: 0 })
  sortOrder: number;

  @Column({ default: true })
  active: boolean;
}
