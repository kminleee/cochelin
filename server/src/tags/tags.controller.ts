import { Controller, Get } from '@nestjs/common';
import { TagsService } from './tags.service';
import { Public } from '../common/decorators';

@Public()
@Controller('tags')
export class TagsController {
  constructor(private readonly tagsService: TagsService) {}

  // 꿀팁 필터 목록
  @Get('honey-tips')
  honeyTips() {
    return this.tagsService.listHoneyTips();
  }
}
