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

  @Public()
  @Get()
  findAll(@Query() query: QueryCourseDto) {
    return this.coursesService.findAll(query);
  }

  @Public()
  @Get('by-place/:placeId')
  findByPlace(@Param('placeId') placeId: string) {
    return this.coursesService.findByPlace(placeId);
  }

  @Public()
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.coursesService.findOneAndCountView(id);
  }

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