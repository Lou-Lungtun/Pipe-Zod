import 'reflect-metadata';
// เลือกชนิด versioning ที่ใส่เลขเวอร์ชันไว้ใน URL
import { VersioningType } from '@nestjs/common';
// เครื่องมือสำหรับสร้าง NestJS application
import { NestFactory } from '@nestjs/core';
// ดึง module หลัก ซึ่งรวม API ทั้งสามระบบ
import { AppModule } from './app.module.js';
 
// ฟังก์ชันเริ่มต้น server
async function bootstrap() {
  // สร้างแอปจาก module หลัก
  const app = await NestFactory.create(AppModule);
  // ทำให้ controller ที่ตั้ง version 1 ใช้ URL รูปแบบ /v1/...
  app.enableVersioning({ type: VersioningType.URI });
  // เปิดรับ request ที่ port 3000
  await app.listen(3000);
}
// เรียกฟังก์ชันเพื่อเริ่ม server
bootstrap();
