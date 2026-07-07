import { Controller, Get, Query } from '@nestjs/common';
import { SearchService } from './search.service';
import { Public } from '../common/decorators';
import { SearchCourseDto, SearchPlaceQueryDto } from './dto/search.dto';

// 검색 탭: 전체·코스·장소 (FR-SRCH-01). 탭별 필터 셋 분리.
@Public()
@Controller('search')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get('courses')
  courses(@Query() dto: SearchCourseDto) {
    return this.searchService.searchCourses(dto);
  }

  @Get('places')
  places(@Query() dto: SearchPlaceQueryDto) {
    return this.searchService.searchPlaces(dto);
  }
}
