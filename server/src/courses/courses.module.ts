import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Course } from './entities/course.entity';
import { CoursePlace } from './entities/course-place.entity';
import { CoursesService } from './courses.service';
import { CoursesController } from './courses.controller';
import { PlacesModule } from '../places/places.module';
import { TagsModule } from '../tags/tags.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Course, CoursePlace]),
    PlacesModule,
    TagsModule,
  ],
  providers: [CoursesService],
  controllers: [CoursesController],
  exports: [CoursesService],
})
export class CoursesModule {}
