import { Controller, Get, Param, Query } from '@nestjs/common';
import { PlacesService } from './places.service';
import { SearchPlaceDto } from './dto/place.dto';
import { Public } from '../common/decorators';

@Controller('places')
export class PlacesController {
  constructor(private readonly placesService: PlacesService) {}

  // 카카오맵 키워드 검색 (에디터에서 장소 추가) — FR-EDT-06
  @Get('search')
  search(@Query() dto: SearchPlaceDto) {
    return this.placesService.search(dto.query, dto.x, dto.y);
  }

  // 장소 상세 (장소 우선러 진입) — FR-PLC-01~03
  @Public()
  @Get(':id')
  async detail(@Param('id') id: string) {
    const place = await this.placesService.findById(id);
    await this.placesService.incrementView(id);
    return place;
  }
}
