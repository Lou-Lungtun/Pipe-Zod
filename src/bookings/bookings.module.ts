// ดึง decorator สำหรับบอกไว้ NestJS module
import { Module } from '@nestjs/common';
// ดึงตัวรับ HTTP request ของระบบจอง
import { BookingsController } from './bookings.controller.js';
// ดึงตัวดูแลข้อมูลการจอง
import { BookingsService } from './bookings.service.js';

// ลงทะเบียน controller และ service เพื่อเปิดใช้งาน feature การจอง
@Module({ controllers: [BookingsController], providers: [BookingsService] })
export class BookingsModule {}
