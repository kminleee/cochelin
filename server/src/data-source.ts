import 'reflect-metadata';
import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';

// 마이그레이션·시드용 독립 DataSource (운영에서 synchronize=false 시 사용)
dotenv.config();

export default new DataSource({
  type: 'mysql',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT ?? '3306', 10),
  username: process.env.DB_USERNAME || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_DATABASE || 'cochelin',
  entities: ['src/**/*.entity.ts'],
  migrations: ['src/migrations/*.ts'],
  charset: 'utf8mb4',
});
