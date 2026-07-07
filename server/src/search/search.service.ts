import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Course } from '../courses/entities/course.entity';
import { Place } from '../places/entities/place.entity';
import { Visibility } from '../common/enums';
import { Paginated } from '../common/dto/pagination.dto';
import { SearchCourseDto, SearchPlaceQueryDto } from './dto/search.dto';

@Injectable()
export class SearchService {
  constructor(
    @InjectRepository(Course)
    private readonly courseRepo: Repository<Course>,
    @InjectRepository(Place)
    private readonly placeRepo: Repository<Place>,
  ) {}

  // ── 코스 검색 (FR-SRCH-03) : 지역·테마·꿀팁(역검색)·해시태그 자유검색 ──
  async searchCourses(dto: SearchCourseDto): Promise<Paginated<Course>> {
    const qb = this.courseRepo
      .createQueryBuilder('course')
      .leftJoinAndSelect('course.author', 'author')
      .leftJoinAndSelect('course.hashtags', 'hashtags')
      .where('course.visibility = :vis', { vis: Visibility.PUBLIC });

    if (dto.region) qb.andWhere('course.region = :region', {
      region: dto.region,
    });
    if (dto.themeSlug) qb.andWhere('course.themeSlug = :theme', {
      theme: dto.themeSlug,
    });

    // 해시태그·키워드 자유검색 (FR-SRCH-06)
    if (dto.q) {
      const q = dto.q.replace(/^#/, '');
      qb.andWhere(
        '(course.title LIKE :kw OR hashtags.name LIKE :kw OR course.summary LIKE :kw)',
        { kw: `%${q}%` },
      );
    }

    // 꿀팁 역검색 (FR-SRCH-05) — 지정한 slug를 모두 가진 코스
    if (dto.honeyTips?.length) {
      qb.andWhere(
        `course.id IN (
          SELECT cht.courseId FROM course_honey_tips cht
          JOIN honey_tip_tags h ON h.id = cht.honeyTipTagId
          WHERE h.slug IN (:...slugs)
          GROUP BY cht.courseId
          HAVING COUNT(DISTINCT h.slug) = :cnt
        )`,
        { slugs: dto.honeyTips, cnt: dto.honeyTips.length },
      );
    }

    if (dto.sort === 'recent') {
      qb.orderBy('course.publishedAt', 'DESC');
    } else {
      qb.orderBy('course.saveCount', 'DESC').addOrderBy(
        'course.viewCount',
        'DESC',
      );
    }

    qb.skip(dto.skip).take(dto.limit);
    const [items, total] = await qb.getManyAndCount();
    return { items, total, page: dto.page, limit: dto.limit };
  }

  // ── 장소 검색 (FR-SRCH-04) : 카테고리·지역·꿀팁 ──
  async searchPlaces(dto: SearchPlaceQueryDto): Promise<Paginated<Place>> {
    const qb = this.placeRepo.createQueryBuilder('place');

    if (dto.q) qb.andWhere('place.name LIKE :kw', { kw: `%${dto.q}%` });
    if (dto.category) qb.andWhere('place.category LIKE :cat', {
      cat: `%${dto.category}%`,
    });
    if (dto.region) qb.andWhere('place.region = :region', {
      region: dto.region,
    });

    if (dto.honeyTips?.length) {
      qb.andWhere(
        `place.id IN (
          SELECT pht.placeId FROM place_honey_tips pht
          JOIN honey_tip_tags h ON h.id = pht.honeyTipTagId
          WHERE h.slug IN (:...slugs)
          GROUP BY pht.placeId
          HAVING COUNT(DISTINCT h.slug) = :cnt
        )`,
        { slugs: dto.honeyTips, cnt: dto.honeyTips.length },
      );
    }

    if (dto.sort === 'recent') {
      qb.orderBy('place.createdAt', 'DESC');
    } else {
      qb.orderBy('place.saveCount', 'DESC').addOrderBy(
        'place.viewCount',
        'DESC',
      );
    }

    qb.skip(dto.skip).take(dto.limit);
    const [items, total] = await qb.getManyAndCount();
    return { items, total, page: dto.page, limit: dto.limit };
  }
}
