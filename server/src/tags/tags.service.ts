import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { HoneyTipTag } from './entities/honey-tip-tag.entity';
import { Hashtag } from './entities/hashtag.entity';

@Injectable()
export class TagsService {
  constructor(
    @InjectRepository(HoneyTipTag)
    private readonly honeyRepo: Repository<HoneyTipTag>,
    @InjectRepository(Hashtag)
    private readonly hashtagRepo: Repository<Hashtag>,
  ) {}

  // 구조화 꿀팁 태그 전체 (필터 UI용) — 사전 정의 폐쇄 집합
  listHoneyTips(): Promise<HoneyTipTag[]> {
    return this.honeyRepo.find({
      where: { active: true },
      order: { sortOrder: 'ASC' },
    });
  }

  findHoneyBySlugs(slugs: string[]): Promise<HoneyTipTag[]> {
    if (!slugs?.length) return Promise.resolve([]);
    return this.honeyRepo.find({ where: { slug: In(slugs) } });
  }

  // 해시태그 확보(없으면 생성) — 자유 입력
  async ensureHashtags(names: string[]): Promise<Hashtag[]> {
    if (!names?.length) return [];
    const cleaned = [...new Set(names.map((n) => n.replace(/^#/, '').trim()))]
      .filter(Boolean);
    const result: Hashtag[] = [];
    for (const name of cleaned) {
      let tag = await this.hashtagRepo.findOne({ where: { name } });
      if (!tag) tag = await this.hashtagRepo.save(this.hashtagRepo.create({ name }));
      result.push(tag);
    }
    return result;
  }
}
