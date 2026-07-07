import { Controller, Get, Query } from '@nestjs/common';
import { RecommendService } from './recommend.service';
import { Public } from '../common/decorators';

@Public()
@Controller('recommend')
export class RecommendController {
  constructor(private readonly recommendService: RecommendService) {}

  // 취향 미입력·앵커 유무와 무관하게 즉시 코스 반환 (FR-ONB-04, NFR-02)
  @Get()
  recommend(
    @Query('lat') lat?: string,
    @Query('lng') lng?: string,
    @Query('region') region?: string,
    @Query('anchorPlaceId') anchorPlaceId?: string,
    @Query('themeSlug') themeSlug?: string,
  ) {
    return this.recommendService.recommend({
      lat: lat ? parseFloat(lat) : undefined,
      lng: lng ? parseFloat(lng) : undefined,
      region,
      anchorPlaceId,
      themeSlug,
    });
  }
}
