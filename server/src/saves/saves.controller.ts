import {
  Body,
  Controller,
  Get,
  Param,
  ParseEnumPipe,
  Post,
  Query,
} from '@nestjs/common';
import { SavesService } from './saves.service';
import { CurrentUser } from '../common/decorators';
import { TargetType } from '../common/enums';

@Controller('saves')
export class SavesController {
  constructor(private readonly savesService: SavesService) {}

  // 찜 화면 (전체/코스/장소 탭)
  @Get()
  list(
    @CurrentUser('id') userId: string,
    @Query('tab') tab: 'all' | 'course' | 'place' = 'all',
  ) {
    return this.savesService.list(userId, tab);
  }

  // 최근 본 항목
  @Get('recent')
  recent(@CurrentUser('id') userId: string) {
    return this.savesService.listRecent(userId);
  }

  // 찜 여부 일괄 조회
  @Post('flags')
  flags(
    @CurrentUser('id') userId: string,
    @Body() body: { targetType: TargetType; ids: string[] },
  ) {
    return this.savesService.savedFlags(userId, body.targetType, body.ids ?? []);
  }

  // 찜 토글 (단일 하트)
  @Post(':targetType/:targetId')
  toggle(
    @CurrentUser('id') userId: string,
    @Param('targetType', new ParseEnumPipe(TargetType)) targetType: TargetType,
    @Param('targetId') targetId: string,
  ) {
    return this.savesService.toggle(userId, targetType, targetId);
  }

  // 조회 기록 (최근 본)
  @Post(':targetType/:targetId/view')
  view(
    @CurrentUser('id') userId: string,
    @Param('targetType', new ParseEnumPipe(TargetType)) targetType: TargetType,
    @Param('targetId') targetId: string,
  ) {
    return this.savesService.recordView(userId, targetType, targetId);
  }
}
