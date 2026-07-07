import {
  BadRequestException,
  Injectable,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Save } from './entities/save.entity';
import { RecentView } from './entities/recent-view.entity';
import { TargetType } from '../common/enums';
import { CoursesService } from '../courses/courses.service';
import { PlacesService } from '../places/places.service';

@Injectable()
export class SavesService {
  constructor(
    @InjectRepository(Save)
    private readonly saveRepo: Repository<Save>,
    @InjectRepository(RecentView)
    private readonly recentRepo: Repository<RecentView>,
    private readonly coursesService: CoursesService,
    private readonly placesService: PlacesService,
  ) {}

  // ── 찜 토글 (단일 하트 액션, 2층 구조) — FR-SAVE-01/02 ──
  async toggle(userId: string, targetType: TargetType, targetId: string) {
    const existing = await this.saveRepo.findOne({
      where: { userId, targetType, targetId },
    });

    if (existing) {
      await this.saveRepo.remove(existing);
      await this.adjustCount(targetType, targetId, -1);
      return { saved: false };
    }

    // 저장 시점 좌표 스냅샷 (장소일 때) — FR-SAVE-05, DR-02
    const snapshot: Partial<Save> = {};
    if (targetType === TargetType.PLACE) {
      const place = await this.placesService.findById(targetId);
      snapshot.snapshotLat = place.latitude;
      snapshot.snapshotLng = place.longitude;
      snapshot.snapshotRegion = place.region;
    } else {
      // 대상 존재 검증
      await this.coursesService.findOne(targetId);
    }

    await this.saveRepo.save(
      this.saveRepo.create({ userId, targetType, targetId, ...snapshot }),
    );
    await this.adjustCount(targetType, targetId, 1);
    return { saved: true };
  }

  private async adjustCount(
    targetType: TargetType,
    targetId: string,
    delta: number,
  ) {
    if (targetType === TargetType.COURSE) {
      await this.coursesService.adjustSaveCount(targetId, delta);
    } else {
      await this.placesService.adjustSaveCount(targetId, delta);
    }
  }

  // ── 찜 화면 (전체·코스·장소 탭) — FR-SAVE-03 ──
  async list(userId: string, tab: 'all' | 'course' | 'place') {
    const where: any = { userId };
    if (tab === 'course') where.targetType = TargetType.COURSE;
    if (tab === 'place') where.targetType = TargetType.PLACE;

    // 내부 정렬: 최신순 (지역 토글 UI 미노출, DR-12 / FR-SAVE-04)
    const saves = await this.saveRepo.find({
      where,
      order: { createdAt: 'DESC' },
    });

    const courseIds = saves
      .filter((s) => s.targetType === TargetType.COURSE)
      .map((s) => s.targetId);
    const placeIds = saves
      .filter((s) => s.targetType === TargetType.PLACE)
      .map((s) => s.targetId);

    const courses = courseIds.length
      ? await this.coursesService.getRepo().find({
          where: { id: In(courseIds) },
          relations: ['author'],
        })
      : [];
    const places = placeIds.length
      ? await this.placesService.findByIds(placeIds)
      : [];

    const courseMap = new Map(courses.map((c) => [c.id, c]));
    const placeMap = new Map(places.map((p) => [p.id, p]));

    const items = saves
      .map((s) => ({
        targetType: s.targetType,
        savedAt: s.createdAt,
        data:
          s.targetType === TargetType.COURSE
            ? courseMap.get(s.targetId)
            : placeMap.get(s.targetId),
      }))
      .filter((i) => i.data);

    // 전체 탭이면 '최근 본 항목'을 함께 반환 (FR-SAVE-03)
    let recent: unknown = undefined;
    if (tab === 'all') recent = await this.listRecent(userId);

    return { items, recent };
  }

  // 특정 대상들의 찜 여부 (클라이언트 하트 상태 표시용)
  async savedFlags(userId: string, targetType: TargetType, ids: string[]) {
    if (!ids.length) return {};
    const saves = await this.saveRepo.find({
      where: { userId, targetType, targetId: In(ids) },
    });
    const set = new Set(saves.map((s) => s.targetId));
    return Object.fromEntries(ids.map((id) => [id, set.has(id)]));
  }

  // ── 최근 본 항목 — FR-DSC-04 ──
  async recordView(userId: string, targetType: TargetType, targetId: string) {
    const existing = await this.recentRepo.findOne({
      where: { userId, targetType, targetId },
    });
    if (existing) {
      existing.viewedAt = new Date();
      await this.recentRepo.save(existing);
    } else {
      await this.recentRepo.save(
        this.recentRepo.create({ userId, targetType, targetId }),
      );
    }
    return { ok: true };
  }

  async listRecent(userId: string, limit = 10) {
    const recents = await this.recentRepo.find({
      where: { userId },
      order: { viewedAt: 'DESC' },
      take: limit,
    });
    const courseIds = recents
      .filter((r) => r.targetType === TargetType.COURSE)
      .map((r) => r.targetId);
    const placeIds = recents
      .filter((r) => r.targetType === TargetType.PLACE)
      .map((r) => r.targetId);

    const courses = courseIds.length
      ? await this.coursesService.getRepo().find({ where: { id: In(courseIds) } })
      : [];
    const places = placeIds.length
      ? await this.placesService.findByIds(placeIds)
      : [];
    const courseMap = new Map(courses.map((c) => [c.id, c]));
    const placeMap = new Map(places.map((p) => [p.id, p]));

    return recents
      .map((r) => ({
        targetType: r.targetType,
        viewedAt: r.viewedAt,
        data:
          r.targetType === TargetType.COURSE
            ? courseMap.get(r.targetId)
            : placeMap.get(r.targetId),
      }))
      .filter((i) => i.data);
  }
}
