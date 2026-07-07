import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Course } from './course.entity';
import { Place } from '../../places/entities/place.entity';

// 코스에 포함된 장소 (순서·동선). 최소 2개 이상 (FR-EDT-08)
@Entity('course_places')
export class CoursePlace {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Course, (course) => course.coursePlaces, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'courseId' })
  course: Course;

  @Column()
  courseId: string;

  @ManyToOne(() => Place, (place) => place.coursePlaces, { eager: true })
  @JoinColumn({ name: 'placeId' })
  place: Place;

  @Column()
  placeId: string;

  // 동선 순서
  @Column({ default: 0 })
  sortOrder: number;

  // 이 장소에 대한 크리에이터 설명 (inline 본문 보조)
  @Column({ type: 'text', nullable: true })
  description?: string;

  // 이 장소 블록에 붙은 꿀팁 slug (inline 표시용) (FR-EDT-04)
  @Column({ type: 'simple-array', nullable: true })
  honeyTipSlugs?: string[];
}
