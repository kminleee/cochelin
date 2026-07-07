import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Course } from '../courses/entities/course.entity';
import { Place } from '../places/entities/place.entity';
import { DiscoverService } from './discover.service';
import { DiscoverController } from './discover.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Course, Place])],
  providers: [DiscoverService],
  controllers: [DiscoverController],
})
export class DiscoverModule {}
