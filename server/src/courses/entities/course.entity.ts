import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { CourseType, Visibility } from '../../common/enums';
import { User } from '../../users/entities/user.entity';
import { CoursePlace } from './course-place.entity';
import { HoneyTipTag } from '../../tags/entities/honey-tip-tag.entity';
import { Hashtag } from '../../tags/entities/hashtag.entity';

// 코스 — 발견·저장·공유의 기본 단위 (SRS §1.4)
@Entity('courses')
export class Course {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column({ type: 'enum', enum: CourseType, default: CourseType.POST })
  type: CourseType;

  // 블로그식 inline 본문 (게시글형). 장소·꿀팁이 글 흐름 안에 삽입됨 (FR-EDT-03)
  @Column({ type: 'longtext', nullable: true })
  body?: string;

  @Column({ nullable: true })
  summary?: string;

  // 맥락 라벨 (예: "비 오는 오늘 · 성수 · 실내 데이트 코스")
  @Column({ nullable: true })
  contextLabel?: string;

  @Index()
  @Column({ nullable: true })
  region?: string;

  // 테마 slug (예: 'date', 'indoor')
  @Index()
  @Column({ nullable: true })
  themeSlug?: string;

  @Column({ nullable: true })
  coverImageUrl?: string;

  // 릴스형 영상 URL (≤30초)
  @Column({ nullable: true })
  videoUrl?: string;

  @Column({ type: 'enum', enum: Visibility, default: Visibility.DRAFT })
  visibility: Visibility;

  // 자체 수집 시그널 (DR-05, FR-CRS-10)
  @Column({ default: 0 })
  viewCount: number;

  @Column({ default: 0 })
  saveCount: number;

  @Column({ nullable: true })
  publishedAt?: Date;

  @ManyToOne(() => User, (user) => user.courses, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'authorId' })
  author: User;

  @Column()
  authorId: string;

  @OneToMany(() => CoursePlace, (cp) => cp.course, { cascade: true })
  coursePlaces: CoursePlace[];

  // 코스 단위 꿀팁(역검색용, FR-SRCH-05)
  @ManyToMany(() => HoneyTipTag, { cascade: false })
  @JoinTable({
    name: 'course_honey_tips',
    joinColumn: { name: 'courseId', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'honeyTipTagId', referencedColumnName: 'id' },
  })
  honeyTips: HoneyTipTag[];

  @ManyToMany(() => Hashtag, (h) => h.courses, { cascade: true })
  @JoinTable({
    name: 'course_hashtags',
    joinColumn: { name: 'courseId', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'hashtagId', referencedColumnName: 'id' },
  })
  hashtags: Hashtag[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
