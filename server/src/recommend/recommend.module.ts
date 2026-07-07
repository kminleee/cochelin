import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Course } from '../courses/entities/course.entity';
import { RecommendService } from './recommend.service';
import { RecommendController } from './recommend.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Course])],
  providers: [RecommendService],
  controllers: [RecommendController],
  exports: [RecommendService],
})
export class RecommendModule {}
