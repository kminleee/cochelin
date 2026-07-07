import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

// 지역 — 운영자 확장 가능 (NFR-04)
@Entity('regions')
export class Region {
  @PrimaryGeneratedColumn()
  id: number;

  @Index({ unique: true })
  @Column({ length: 40 })
  name: string; // 예: '성수', '한남', '대전', '거제', '죽전'

  @Column({ default: 0 })
  sortOrder: number;

  @Column({ default: true })
  active: boolean;
}
