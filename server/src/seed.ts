import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AppModule } from './app.module';
import { HoneyTipTag } from './tags/entities/honey-tip-tag.entity';
import { Region } from './taxonomy/entities/region.entity';
import { Theme } from './taxonomy/entities/theme.entity';

// 초기 참조 데이터 시드: 꿀팁 태그(폐쇄 집합) · 지역 · 테마
// 실행: npm run seed  (DB가 떠 있고 스키마가 생성된 상태여야 함)
async function seed() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const logger = new Logger('Seed');

  const honeyRepo = app.get<Repository<HoneyTipTag>>(
    getRepositoryToken(HoneyTipTag),
  );
  const regionRepo = app.get<Repository<Region>>(getRepositoryToken(Region));
  const themeRepo = app.get<Repository<Theme>>(getRepositoryToken(Theme));

  // ── 구조화 꿀팁 태그 (DR-08) ──
  const honeyTips = [
    { slug: 'outlet', name: '콘센트', category: '편의' },
    { slug: 'parking', name: '주차', category: '편의' },
    { slug: 'no-waiting', name: '웨이팅 적음', category: '환경' },
    { slug: 'quiet', name: '조용함', category: '환경' },
    { slug: 'photo-spot', name: '사진맛집', category: '분위기' },
    { slug: 'pet-friendly', name: '반려동물', category: '편의' },
    { slug: 'solo-ok', name: '혼자가기좋음', category: '환경' },
    { slug: 'late-night', name: '늦게까지', category: '편의' },
  ];
  for (let i = 0; i < honeyTips.length; i++) {
    const t = honeyTips[i];
    const exists = await honeyRepo.findOne({ where: { slug: t.slug } });
    if (!exists) await honeyRepo.save(honeyRepo.create({ ...t, sortOrder: i }));
  }

  // ── 지역 (NFR-04, 운영자 확장) ──
  const regions = ['성수', '한남', '죽전', '대전', '거제'];
  for (let i = 0; i < regions.length; i++) {
    const name = regions[i];
    const exists = await regionRepo.findOne({ where: { name } });
    if (!exists) await regionRepo.save(regionRepo.create({ name, sortOrder: i }));
  }

  // ── 테마 (FR-SRCH-03, '실내' 포함) ──
  const themes = [
    { slug: 'date', name: '데이트' },
    { slug: 'exhibition', name: '전시' },
    { slug: 'walk', name: '산책' },
    { slug: 'cafe', name: '카페' },
    { slug: 'indoor', name: '실내' },
    { slug: 'bread', name: '빵투어' },
    { slug: 'study', name: '카공' },
  ];
  for (let i = 0; i < themes.length; i++) {
    const t = themes[i];
    const exists = await themeRepo.findOne({ where: { slug: t.slug } });
    if (!exists) await themeRepo.save(themeRepo.create({ ...t, sortOrder: i }));
  }

  logger.log('시드 완료: 꿀팁 태그 · 지역 · 테마');
  await app.close();
}

seed().catch((e) => {
  // eslint-disable-next-line no-console
  console.error(e);
  process.exit(1);
});
