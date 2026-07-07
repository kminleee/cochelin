import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Place } from './entities/place.entity';
import { KakaoService } from './kakao.service';
import { UpsertPlaceDto } from './dto/place.dto';
import { TargetType } from '../common/enums';

@Injectable()
export class PlacesService {
  constructor(
    @InjectRepository(Place)
    private readonly repo: Repository<Place>,
    private readonly kakao: KakaoService,
  ) {}

  // 카카오 키워드 검색 (에디터 장소 추가) — 우리 DB에 저장하지 않고 후보만 반환
  search(query: string, x?: number, y?: number) {
    return this.kakao.searchKeyword(query, x, y);
  }

  // 카카오 장소를 우리 DB에 스냅샷으로 확보(있으면 재사용) — DR-02
  async ensurePlace(dto: UpsertPlaceDto): Promise<Place> {
    const found = await this.repo.findOne({
      where: { kakaoPlaceId: dto.kakaoPlaceId },
    });
    if (found) return found;
    const place = this.repo.create(dto);
    return this.repo.save(place);
  }

  async findById(id: string): Promise<Place> {
    const place = await this.repo.findOne({
      where: { id },
      relations: ['honeyTips'],
    });
    if (!place) throw new NotFoundException('장소를 찾을 수 없어요.');
    return place;
  }

  findByIds(ids: string[]): Promise<Place[]> {
    if (ids.length === 0) return Promise.resolve([]);
    return this.repo.find({ where: { id: In(ids) } });
  }

  // 조회 시 조회수 +1 (자체 수집, DR-05)
  async incrementView(id: string) {
    await this.repo.increment({ id }, 'viewCount', 1);
  }

  async adjustSaveCount(id: string, delta: number) {
    if (delta > 0) await this.repo.increment({ id }, 'saveCount', delta);
    else await this.repo.decrement({ id }, 'saveCount', Math.abs(delta));
  }

  getRepo() {
    return this.repo;
  }

  readonly targetType = TargetType.PLACE;
}
