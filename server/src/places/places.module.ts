import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Place } from './entities/place.entity';
import { PlacesService } from './places.service';
import { PlacesController } from './places.controller';
import { KakaoService } from './kakao.service';

@Module({
  imports: [TypeOrmModule.forFeature([Place])],
  providers: [PlacesService, KakaoService],
  controllers: [PlacesController],
  exports: [PlacesService, KakaoService],
})
export class PlacesModule {}
