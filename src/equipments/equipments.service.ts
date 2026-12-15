import { Injectable, NotFoundException } from '@nestjs/common';
import { Equipment, equipments } from './equipments.data.js';
import { parseWithZod } from '../common/pipes/zod-validation.pipe.js';
import { CreateEquipmentSchema } from './schemas/equipment.schema.js';
import type {
  CreateEquipmentDto,
  UpdateEquipmentDto,
} from './schemas/equipment.schema.js';

@Injectable()
export class EquipmentsService {
  // ทำสำเนาลิสต์ตั้งต้นเพื่อให้ POST/PATCH/DELETE แก้ข้อมูลระหว่างรันได้
  private items: Equipment[] = [...equipments];
  private nextId = 11;

  findAll(filters: { category?: string; status?: string }, page: number, limit: number) {
    // filter ซ้อนกัน จึงเมื่อส่ง category และ status มาพร้อมกันต้องตรงทั้งคู่
    const filtered = this.items.filter((item) =>
      (!filters.category || item.category === filters.category) &&
      (!filters.status || item.status === filters.status),
    );
    // คิดจุดเริ่มของหน้าที่ขอ แล้วตัดเอาเฉพาะรายการในหน้านั้น
    const start = (page - 1) * limit;
    return {
      data: filtered.slice(start, start + limit),
      meta: { page, limit, total: filtered.length, totalPages: Math.ceil(filtered.length / limit) },
    };
  }

  search(q: string): Equipment[] {
    // แปลงทั้งคำค้นและชื่อเป็นตัวพิมพ์เล็กก่อน เพื่อหาโดยไม่สนตัวพิมพ์
    const keyword = q.toLowerCase();
    return this.items.filter((item) => item.name.toLowerCase().includes(keyword));
  }

  findOne(id: number): Equipment {
    const item = this.items.find((equipment) => equipment.id === id);
    // ถ้าไม่มี id นี้ โยน 404 ให้ NestJS สร้าง HTTP error response
    if (!item) throw new NotFoundException(`ไม่พบอุปกรณ์รหัส ${id}`);
    return item;
  }

  create(input: CreateEquipmentDto): Equipment {
    // สร้าง id ใหม่ แล้วเพิ่มอุปกรณ์เข้าลิสต์ที่เก็บในหน่วยความจำ
    const item: Equipment = { id: this.nextId++, ...input };
    this.items.push(item);
    return item;
  }

  update(id: number, changes: UpdateEquipmentDto): Equipment {
    // เรียก findOne ก่อนเพื่อให้ได้ 404 หากไม่พบ จากนั้นผสานเฉพาะค่าที่ส่งมา
    const item = this.findOne(id);
    // ตรวจค่าหลังรวม เพื่อไม่ให้ PATCH แยกช่องแล้วละเมิดกฎ repair/ราคา
    const validated = parseWithZod(CreateEquipmentSchema, {
      name: item.name,
      category: item.category,
      status: item.status,
      pricePerDay: item.pricePerDay,
      year: item.year,
      ...changes,
    });
    Object.assign(item, validated);
    return item;
  }

  remove(id: number): void {
    // หาอุปกรณ์ก่อน แล้วลบออกจากลิสต์; ไม่พบจะได้ 404 จาก findOne
    const item = this.findOne(id);
    this.items.splice(this.items.indexOf(item), 1);
  }
}
