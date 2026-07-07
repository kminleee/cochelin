import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Region } from './entities/region.entity';
import { Theme } from './entities/theme.entity';

@Injectable()
export class TaxonomyService {
  constructor(
    @InjectRepository(Region)
    private readonly regionRepo: Repository<Region>,
    @InjectRepository(Theme)
    private readonly themeRepo: Repository<Theme>,
  ) {}

  listRegions(): Promise<Region[]> {
    return this.regionRepo.find({
      where: { active: true },
      order: { sortOrder: 'ASC' },
    });
  }

  listThemes(): Promise<Theme[]> {
    return this.themeRepo.find({
      where: { active: true },
      order: { sortOrder: 'ASC' },
    });
  }
}
