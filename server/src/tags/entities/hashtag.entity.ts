import {
  Column,
  Entity,
  Index,
  ManyToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Course } from '../../courses/entities/course.entity';

// 자유 해시태그 — 무제한 자유 입력, 트렌드 발견·검색 전용 (DR-09)
@Entity('hashtags')
export class Hashtag {
  @PrimaryGeneratedColumn()
  id: number;

  @Index({ unique: true })
  @Column({ length: 50 })
  name: string;

  @ManyToMany(() => Course, (course) => course.hashtags)
  courses: Course[];
}
