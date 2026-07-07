import { Module } from '@nestjs/common';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import configuration from './config/configuration';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { RolesGuard } from './common/guards/roles.guard';
import { AllExceptionsFilter } from './common/filters/http-exception.filter';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { PlacesModule } from './places/places.module';
import { CoursesModule } from './courses/courses.module';
import { TagsModule } from './tags/tags.module';
import { SavesModule } from './saves/saves.module';
import { SearchModule } from './search/search.module';
import { DiscoverModule } from './discover/discover.module';
import { RecommendModule } from './recommend/recommend.module';
import { TaxonomyModule } from './taxonomy/taxonomy.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [configuration] }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'mysql',
        host: config.get('db.host'),
        port: config.get('db.port'),
        username: config.get('db.username'),
        password: config.get('db.password'),
        database: config.get('db.database'),
        autoLoadEntities: true,
        synchronize: config.get('db.synchronize'),
        charset: 'utf8mb4',
        timezone: 'Z',
      }),
    }),
    AuthModule,
    UsersModule,
    PlacesModule,
    CoursesModule,
    TagsModule,
    SavesModule,
    SearchModule,
    DiscoverModule,
    RecommendModule,
    TaxonomyModule,
  ],
  providers: [
    // 전역 인증 가드 (@Public() 예외) + 역할 가드
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
  ],
})
export class AppModule {}
