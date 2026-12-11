// Module ใช้บอกไว้ว่าแอปประกอบด้วย controller และ feature ใดบ้าง
import { Module } from '@nestjs/common';
// Controller ตัวอย่างเดิมของโปรเจกต์
import { AppController } from './app.controller.js';
// Service ตัวอย่างเดิมของโปรเจกต์
import { AppService } from './app.service.js';
// Feature สำหรับ API อุปกรณ์
import { EquipmentsModule } from './equipments/equipments.module.js';
// Feature สำหรับ API เมนูอาหาร
import { MenusModule } from './menus/menus.module.js';
// Feature สำหรับ API จองห้องประชุม
import { BookingsModule } from './bookings/bookings.module.js';
import { BooksModule } from './books/books.module.js';

// AppModule เป็น module หลักที่ NestJS ใช้เริ่มต้นแอป
@Module({
  // imports ทำให้เส้นทางของทั้งสามระบบถูกดึงเข้ามาใช้งาน
  imports: [EquipmentsModule, MenusModule, BookingsModule, BooksModule],
  // controllers คือจุดรับ request ระดับแอปที่มีอยู่เดิม
  controllers: [AppController],
  // providers คือ service ที่ controller เดิมต้องใช้
  providers: [AppService],
})
// ส่ง module หลักให้ NestFactory ใน main.ts ใช้สร้าง server
export class AppModule {}
