import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Save } from './entities/save.entity';
import { RecentView } from './entities/recent-view.entity';
import { SavesService } from './saves.service';
import { SavesController } from './saves.controller';
import { CoursesModule } from '../courses/courses.module';
import { PlacesModule } from '../places/places.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Save, RecentView]),
    CoursesModule,
    PlacesModule,
  ],
  providers: [SavesService],
  controllers: [SavesController],
  exports: [SavesService],
})
export class SavesModule {}
