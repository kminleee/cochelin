import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Course } from '../courses/entities/course.entity';
import { Place } from '../places/entities/place.entity';
import { UserRole, Visibility } from '../common/enums';

// 홈 구성 (FR-DSC-*): 메인 문구 · 이번 주 인기(코스/장소) · MD픽 · 코셰프픽
// 별점·점수%·AI 문구 미노출 (FR-DSC-09)
// * 최근 본 항목(FR-DSC-04)은 로그인 사용자 전용으로 GET /saves/recent 에서 조회
@Injectable()
export class DiscoverService {
  constructor(
    @InjectRepository(Course)
    private readonly courseRepo: Repository<Course>,
    @InjectRepository(Place)
    private readonly placeRepo: Repository<Place>,
  ) {}

  private publicCourses() {
    return this.courseRepo
      .createQueryBuilder('course')
      .leftJoinAndSelect('course.author', 'author')
      .leftJoinAndSelect('course.hashtags', 'hashtags')
      .where('course.visibility = :vis', { vis: Visibility.PUBLIC });
  }

  async home() {
    // 이번 주 인기 — 코스 (FR-DSC-05)
    const weeklyPopularCourses = await this.publicCourses()
      .orderBy('course.saveCount', 'DESC')
      .addOrderBy('course.viewCount', 'DESC')
      .take(10)
      .getMany();

    // 이번 주 인기 — 장소
    const weeklyPopularPlaces = await this.placeRepo.find({
      order: { saveCount: 'DESC', viewCount: 'DESC' },
      take: 10,
    });

    // MD 픽 — 운영자 셀렉 (FR-DSC-06)
    const mdPick = await this.publicCourses()
      .andWhere('author.role = :role', { role: UserRole.MD })
      .orderBy('course.publishedAt', 'DESC')
      .take(10)
      .getMany();

    // 코셰프 픽 — 크리에이터 셀렉 (FR-DSC-07)
    const cochefPick = await this.publicCourses()
      .andWhere('author.role = :role', { role: UserRole.COCHEF })
      .orderBy('course.saveCount', 'DESC')
      .take(10)
      .getMany();

    return {
      mainPhrase: '오늘 뭐하지? 코슐랭이 골라줄게.',
      weeklyPopular: {
        courses: weeklyPopularCourses,
        places: weeklyPopularPlaces,
      },
      mdPick,
      cochefPick,
    };
  }

  // 코셰프 픽 더보기 전용
  async cochefPickList(page = 1, limit = 20) {
    const [items, total] = await this.publicCourses()
      .andWhere('author.role = :role', { role: UserRole.COCHEF })
      .orderBy('course.saveCount', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();
    return { items, total, page, limit };
  }
}
