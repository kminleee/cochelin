import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Course } from './entities/course.entity';
import { CoursePlace } from './entities/course-place.entity';
import { PlacesService } from '../places/places.service';
import { TagsService } from '../tags/tags.service';
import {
  CreateCourseDto,
  CoursePlaceInputDto,
  QueryCourseDto,
  UpdateCourseDto,
} from './dto/course.dto';
import { User } from '../users/entities/user.entity';
import { UserRole, Visibility } from '../common/enums';
import { Paginated } from '../common/dto/pagination.dto';

@Injectable()
export class CoursesService {
  constructor(
    @InjectRepository(Course)
    private readonly repo: Repository<Course>,
    @InjectRepository(CoursePlace)
    private readonly coursePlaceRepo: Repository<CoursePlace>,
    private readonly placesService: PlacesService,
    private readonly tagsService: TagsService,
    private readonly dataSource: DataSource,
  ) {}

  // 입력 장소 블록 → CoursePlace 엔티티 (신규 카카오 장소는 스냅샷 확보)
  private async buildCoursePlaces(
    inputs: CoursePlaceInputDto[],
  ): Promise<CoursePlace[]> {
    const result: CoursePlace[] = [];
    for (const input of inputs) {
      let placeId = input.placeId;
      if (!placeId && input.place) {
        const place = await this.placesService.ensurePlace(input.place);
        placeId = place.id;
      }
      if (!placeId) continue;
      result.push(
        this.coursePlaceRepo.create({
          placeId,
          sortOrder: input.sortOrder,
          description: input.description,
          honeyTipSlugs: input.honeyTipSlugs,
        }),
      );
    }
    return result;
  }

  // ── 코스 작성 (코셰프·MD 전용) ──────────────
  async create(author: User, dto: CreateCourseDto): Promise<Course> {
    const coursePlaces = await this.buildCoursePlaces(dto.places);
    const honeyTips = await this.tagsService.findHoneyBySlugs(
      dto.honeyTipSlugs ?? [],
    );
    const hashtags = await this.tagsService.ensureHashtags(dto.hashtags ?? []);

    const visibility = dto.visibility ?? Visibility.DRAFT;
    const course = this.repo.create({
      title: dto.title,
      type: dto.type,
      body: dto.body,
      summary: dto.summary,
      contextLabel: dto.contextLabel,
      region: dto.region,
      themeSlug: dto.themeSlug,
      coverImageUrl: dto.coverImageUrl,
      videoUrl: dto.videoUrl,
      visibility,
      publishedAt: visibility === Visibility.PUBLIC ? new Date() : undefined,
      authorId: author.id,
      coursePlaces,
      honeyTips,
      hashtags,
    });
    return this.repo.save(course);
  }

  // ── 코스 목록 (공개만) ────────────────────
  async findAll(query: QueryCourseDto): Promise<Paginated<Course>> {
    const qb = this.repo
      .createQueryBuilder('course')
      .leftJoinAndSelect('course.author', 'author')
      .leftJoinAndSelect('course.hashtags', 'hashtags')
      .where('course.visibility = :vis', { vis: Visibility.PUBLIC });

    if (query.region) qb.andWhere('course.region = :region', {
      region: query.region,
    });
    if (query.themeSlug) qb.andWhere('course.themeSlug = :theme', {
      theme: query.themeSlug,
    });
    if (query.type) qb.andWhere('course.type = :type', { type: query.type });
    if (query.authorId) qb.andWhere('course.authorId = :aid', {
      aid: query.authorId,
    });

    if (query.sort === 'popular') {
      qb.orderBy('course.saveCount', 'DESC').addOrderBy(
        'course.viewCount',
        'DESC',
      );
    } else {
      qb.orderBy('course.publishedAt', 'DESC');
    }

    qb.skip(query.skip).take(query.limit);
    const [items, total] = await qb.getManyAndCount();
    return { items, total, page: query.page, limit: query.limit };
  }

  // ── 코스 상세 (장소 순서 포함) ──────────────
  async findOne(id: string): Promise<Course> {
    const course = await this.repo.findOne({
      where: { id },
      relations: [
        'author',
        'coursePlaces',
        'coursePlaces.place',
        'honeyTips',
        'hashtags',
      ],
      order: { coursePlaces: { sortOrder: 'ASC' } },
    });
    if (!course) throw new NotFoundException('코스를 찾을 수 없어요.');
    return course;
  }

  async findOneAndCountView(id: string): Promise<Course> {
    const course = await this.findOne(id);
    await this.repo.increment({ id }, 'viewCount', 1);
    return course;
  }

  // ── 코스 수정 (작성자·MD) ──────────────────
  async update(user: User, id: string, dto: UpdateCourseDto): Promise<Course> {
    const course = await this.findOne(id);
    this.assertCanEdit(user, course);

    Object.assign(course, {
      title: dto.title ?? course.title,
      body: dto.body ?? course.body,
      summary: dto.summary ?? course.summary,
      contextLabel: dto.contextLabel ?? course.contextLabel,
      region: dto.region ?? course.region,
      themeSlug: dto.themeSlug ?? course.themeSlug,
      coverImageUrl: dto.coverImageUrl ?? course.coverImageUrl,
      videoUrl: dto.videoUrl ?? course.videoUrl,
    });

    if (dto.visibility) {
      if (
        dto.visibility === Visibility.PUBLIC &&
        course.visibility !== Visibility.PUBLIC
      ) {
        course.publishedAt = new Date();
      }
      course.visibility = dto.visibility;
    }

    if (dto.places) {
      await this.coursePlaceRepo.delete({ courseId: course.id });
      course.coursePlaces = await this.buildCoursePlaces(dto.places);
    }
    if (dto.honeyTipSlugs) {
      course.honeyTips = await this.tagsService.findHoneyBySlugs(
        dto.honeyTipSlugs,
      );
    }
    if (dto.hashtags) {
      course.hashtags = await this.tagsService.ensureHashtags(dto.hashtags);
    }

    return this.repo.save(course);
  }

  async remove(user: User, id: string): Promise<{ deleted: boolean }> {
    const course = await this.findOne(id);
    this.assertCanEdit(user, course);
    await this.repo.remove(course);
    return { deleted: true };
  }

  private assertCanEdit(user: User, course: Course) {
    if (course.authorId !== user.id && user.role !== UserRole.MD) {
      throw new ForbiddenException('이 코스를 수정할 권한이 없어요.');
    }
  }

  async adjustSaveCount(id: string, delta: number) {
    if (delta > 0) await this.repo.increment({ id }, 'saveCount', delta);
    else await this.repo.decrement({ id }, 'saveCount', Math.abs(delta));
  }

  getRepo() {
    return this.repo;
  }
}
