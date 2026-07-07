import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { CoursesService } from './courses.service';
import { CurrentUser, Public, Roles } from '../common/decorators';
import { UserRole } from '../common/enums';
import { User } from '../users/entities/user.entity';
import {
  CreateCourseDto,
  QueryCourseDto,
  UpdateCourseDto,
} from './dto/course.dto';

@Controller('courses')
export class CoursesController {
  constructor(private readonly coursesService: CoursesService) {}

  // 공개 코스 목록
  @Public()
  @Get()
  findAll(@Query() query: QueryCourseDto) {
    return this.coursesService.findAll(query);
  }

  // 코스 상세 (조회수 카운트)
  @Public()
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.coursesService.findOneAndCountView(id);
  }

  // 코스 작성 — 코셰프·MD 전용 (FR-ACC-02, FR-EDT-*)
  @Roles(UserRole.COCHEF, UserRole.MD)
  @Post()
  create(@CurrentUser() user: User, @Body() dto: CreateCourseDto) {
    return this.coursesService.create(user, dto);
  }

  @Roles(UserRole.COCHEF, UserRole.MD)
  @Patch(':id')
  update(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body() dto: UpdateCourseDto,
  ) {
    return this.coursesService.update(user, id, dto);
  }

  @Roles(UserRole.COCHEF, UserRole.MD)
  @Delete(':id')
  remove(@CurrentUser() user: User, @Param('id') id: string) {
    return this.coursesService.remove(user, id);
  }
}
