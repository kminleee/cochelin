import { Controller, Get } from '@nestjs/common';
import { TaxonomyService } from './taxonomy.service';
import { Public } from '../common/decorators';

@Public()
@Controller('taxonomy')
export class TaxonomyController {
  constructor(private readonly taxonomyService: TaxonomyService) {}

  @Get('regions')
  regions() {
    return this.taxonomyService.listRegions();
  }

  @Get('themes')
  themes() {
    return this.taxonomyService.listThemes();
  }
}
