import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);

  app.enableCors({ origin: true, credentials: true });
  app.setGlobalPrefix('api');

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  // Swagger 문서 → http://localhost:3000/docs
  const swaggerConfig = new DocumentBuilder()
    .setTitle('코슐랭(Cochelin) API')
    .setDescription('위치 기반 코스 발견 앱 · MVP API')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, document);

  const port = config.get<number>('port') ?? 3000;
  await app.listen(port);
  const logger = new Logger('Bootstrap');
  logger.log(`코슐랭 API 서버 실행 중 → http://localhost:${port}/api`);
  logger.log(`Swagger 문서 → http://localhost:${port}/docs`);
}
bootstrap();