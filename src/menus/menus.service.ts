// ดึง decorator สำหรับสร้าง service และ exception 404 มาใช้
import { Injectable, NotFoundException } from '@nestjs/common';
// ดึงชนิดข้อมูล Menu และลิสต์เมนูตั้งต้นเข้ามาใช้
import { Menu, menus } from './menus.data.js';
// service ใช้ type ที่อนุมานจาก Zod schema เป็นชนิดข้อมูลรับเข้า
import { parseWithZod } from '../common/pipes/zod-validation.pipe.js';
import { CreateMenuSchema } from './schemas/menu.schema.js';
import type { CreateMenuDto, UpdateMenuDto } from './schemas/menu.schema.js';

// Injectable ทำให้ NestJS สร้าง service นี้และส่งให้ controller ได้
@Injectable()
export class MenusService {
  // ทำสำเนาข้อมูลเริ่มต้น เพื่อให้แก้ไขลิสต์นี้ได้โดยไม่เปลี่ยนไฟล์ต้นฉบับ
  private items: Menu[] = [...menus];
  // ข้อมูลเริ่มต้นมี id ถึง 10 ดังนั้น id ใหม่เริ่มที่ 11
  private nextId = 11;

  // ค้นรายการโดยกรอง category, ร้าน และราคาสูงสุด
  findAll(category: string | undefined, shop: string | undefined, maxPrice: number | undefined, page: number, limit: number) {
    // เมื่อส่งตัวกรองหลายค่า รายการต้องผ่านทุกเงื่อนไขที่ระบุ
    const filtered = this.items.filter((menu) =>
      (!category || menu.category === category) &&
      (!shop || menu.shop.toLowerCase().includes(shop.toLowerCase())) &&
      (maxPrice === undefined || menu.price <= maxPrice),
    );
    // แปลงเลขหน้าเป็นจุดเริ่มในลิสต์ เช่น หน้า 2 limit 10 เริ่มตำแหน่ง 10
    const start = (page - 1) * limit;
    // slice เลือกเฉพาะรายการของหน้านี้ แล้ว meta บอกจำนวนผลลัพธ์ทั้งหมด
    return {
      data: filtered.slice(start, start + limit),
      meta: { page, limit, total: filtered.length, totalPages: Math.ceil(filtered.length / limit) },
    };
  }

  // ค้นชื่อเมนูหรือชื่อร้านจากคำค้น q
  search(q: string): Menu[] {
    // ทำคำค้นให้เป็นตัวพิมพ์เล็กเพื่อเปรียบเทียบโดยไม่สนตัวพิมพ์ใหญ่เล็ก
    const keyword = q.toLowerCase();
    // รวมชื่ออาหารกับชื่อร้าน แล้วเช็กว่ามีคำค้นอยู่ในข้อความหรือไม่
    return this.items.filter((menu) => `${menu.name} ${menu.shop}`.toLowerCase().includes(keyword));
  }

  // อ่านเมนูหนึ่งรายการด้วย id
  findOne(id: number): Menu {
    // find ส่งรายการแรกที่ id ตรงกัน หรือ undefined เมื่อไม่มีรายการนั้น
    const menu = this.items.find((item) => item.id === id);
    // โยน 404 เมื่อหาไม่พบ เพื่อให้ NestJS ส่ง error กลับไปยังคนที่เรียก API
    if (!menu) throw new NotFoundException(`ไม่พบเมนูรหัส ${id}`);
    // ส่งเมนูที่พบกลับให้ controller
    return menu;
  }

  // เพิ่มเมนูใหม่ โดยรับข้อมูลทุกช่องยกเว้น id
  create(input: CreateMenuDto): Menu {
    // สร้าง object ใหม่และเลื่อน nextId ไปหนึ่งเพื่อเตรียม id สำหรับครั้งถัดไป
    const menu: Menu = { id: this.nextId++, ...input };
    // push เพิ่ม object เข้าลิสต์ที่ใช้เก็บข้อมูลระหว่างเปิดโปรแกรม
    this.items.push(menu);
    // ส่งเมนูใหม่กลับไปให้ controller ตอบเป็น HTTP 201
    return menu;
  }

  // แก้เฉพาะช่องที่คนเรียก API ส่งมา โดยไม่อนุญาตให้เปลี่ยน id
  update(id: number, changes: UpdateMenuDto): Menu {
    // เช็กว่ามีรายการก่อน ถ้าไม่มี findOne จะส่ง 404
    const menu = this.findOne(id);
    // คัดลอกค่าที่ส่งมาทับช่องเดิม ส่วนช่องอื่นยังคงเดิม
    // ตรวจข้อมูลหลังรวม เพื่อบังคับกฎระดับความเผ็ดกับหมวดหมู่ใน PATCH ด้วย
    const validated = parseWithZod(CreateMenuSchema, {
      name: menu.name,
      shop: menu.shop,
      category: menu.category,
      price: menu.price,
      spicyLevel: menu.spicyLevel,
      ...changes,
    });
    Object.assign(menu, validated);
    // ส่งค่าหลังแก้ไขกลับไป
    return menu;
  }

  // ลบเมนูจากลิสต์ด้วย id
  remove(id: number): void {
    // หาเมนูก่อน หาก id ไม่มีอยู่จะเกิด 404 และไม่ลบอะไร
    const menu = this.findOne(id);
    // หา index ของ object นั้น แล้ว splice ตัดออกหนึ่งรายการ
    this.items.splice(this.items.indexOf(menu), 1);
  }
}
