// ดึง Module decorator มาใช้บอกไว้กลุ่มฟีเจอร์เมนู
import { Module } from '@nestjs/common';
// ดึง controller ซึ่งรับ HTTP request เข้ามา
import { MenusController } from './menus.controller.js';
// ดึง service ซึ่งอ่านและแก้ข้อมูลเมนูเข้ามา
import { MenusService } from './menus.service.js';

// ลงทะเบียน controller และ service เพื่อให้ NestJS เปิดใช้งานได้
@Module({ controllers: [MenusController], providers: [MenusService] })
export class MenusModule {}
