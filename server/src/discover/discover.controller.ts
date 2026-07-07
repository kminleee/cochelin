import { Controller, Get, Query } from '@nestjs/common';
import { DiscoverService } from './discover.service';
import { Public } from '../common/decorators';

@Public()
@Controller('discover')
export class DiscoverController {
  constructor(private readonly discoverService: DiscoverService) {}

  @Get('home')
  home() {
    return this.discoverService.home();
  }

  @Get('cochef-pick')
  cochefPick(@Query('page') page = '1', @Query('limit') limit = '20') {
    return this.discoverService.cochefPickList(
      parseInt(page, 10),
      parseInt(limit, 10),
    );
  }
}
