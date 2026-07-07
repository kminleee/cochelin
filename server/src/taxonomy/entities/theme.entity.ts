import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

// 테마 — 운영자 확장 가능. '실내' 포함 (FR-SRCH-03, NFR-04)
@Entity('themes')
export class Theme {
  @PrimaryGeneratedColumn()
  id: number;

  @Index({ unique: true })
  @Column({ length: 40 })
  slug: string; // 예: 'date', 'exhibition', 'walk', 'cafe', 'indoor'

  @Column({ length: 40 })
  name: string; // 예: '데이트', '전시', '산책', '카페', '실내'

  @Column({ default: 0 })
  sortOrder: number;

  @Column({ default: true })
  active: boolean;
}
