// Module ใช้รวมส่วนต่าง ๆ ของระบบอุปกรณ์ให้ NestJS รู้จัก
import { Module } from '@nestjs/common';
// Controller รับ request ที่ส่งเข้ามายัง /v1/equipments
import { EquipmentsController } from './equipments.controller.js';
// Service ทำงานอ่านและแก้ไขลิสต์ข้อมูล
import { EquipmentsService } from './equipments.service.js';

// ลงทะเบียน controller และ service เป็น feature ของ NestJS
@Module({ controllers: [EquipmentsController], providers: [EquipmentsService] })
// AppModule import class นี้เพื่อเปิดใช้ API อุปกรณ์
export class EquipmentsModule {}
