// ดึงเครื่องมือ NestJS สำหรับเส้นทาง HTTP, รับข้อมูล และตอบ error มาใช้
import { BadRequestException, Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
// ดึง service ที่ทำงานกับลิสต์มาใช้
import { MenusService } from './menus.service.js';
// DTO แยกรูปแบบข้อมูลที่ใช้สร้างและแก้ไขเมนู
import { CreateMenuDto } from './dto/create-menu.dto.js';
import { UpdateMenuDto } from './dto/update-menu.dto.js';

// ตั้งค่าหมวดหมู่ที่ API ยอมรับ
const CATEGORIES = ['rice', 'noodle', 'drink', 'dessert'] as const;
// ตั้งค่าจำนวนสูงสุดที่ขอได้ต่อหนึ่งหน้า
const MAX_LIMIT = 50;

// เช็ก body ของ POST และ PATCH ก่อนส่งค่าไปแก้ใน service
function validateBody(value: unknown, partial: boolean): Partial<CreateMenuDto> {
  // body ต้องเป็น object และห้ามเป็น null หรือ array
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new BadRequestException('Body ต้องเป็น JSON object');
  // บอก TypeScript ว่า body เป็น object ที่มี key เป็นข้อความ
  const body = value as Record<string, unknown>;
  // รายชื่อช่องที่คนเรียก API ส่งเข้ามาได้
  const allowed = ['name', 'shop', 'category', 'price', 'spicyLevel'];
  // วนเช็กทุก key ที่ส่งมา ถ้า API ไม่รู้จักช่องนั้นก็แจ้ง 400
  for (const key of Object.keys(body)) if (!allowed.includes(key)) throw new BadRequestException(`ไม่รู้จักฟิลด์ ${key}`);
  // POST ต้องมีข้อมูลครบทุกช่อง ส่วน PATCH ส่งมาเฉพาะช่องที่แก้ได้
  if (!partial && allowed.some((key) => !(key in body))) throw new BadRequestException('POST ต้องส่ง name, shop, category, price และ spicyLevel ให้ครบ');
  // PATCH ที่ไม่มีช่องให้แก้ถือว่าเป็นข้อมูลไม่โอเค
  if (partial && Object.keys(body).length === 0) throw new BadRequestException('PATCH ต้องส่งฟิลด์ที่ต้องการแก้อย่างน้อยหนึ่งฟิลด์');
  // name ต้องเป็นข้อความยาว 1 ถึง 120 ตัวอักษร
  if ('name' in body && (typeof body.name !== 'string' || body.name.length < 1 || body.name.length > 120)) throw new BadRequestException('name ต้องยาว 1 ถึง 120 อักขระ');
  // shop ต้องเป็นข้อความยาว 1 ถึง 60 ตัวอักษร
  if ('shop' in body && (typeof body.shop !== 'string' || body.shop.length < 1 || body.shop.length > 60)) throw new BadRequestException('shop ต้องยาว 1 ถึง 60 อักขระ');
  // category ต้องเป็นหนึ่งในสี่ค่าที่ตั้งค่าไว้
  if ('category' in body && (typeof body.category !== 'string' || !CATEGORIES.includes(body.category as (typeof CATEGORIES)[number]))) throw new BadRequestException(`category ต้องเป็น ${CATEGORIES.join(', ')}`);
  // price ต้องเป็นจำนวนเต็มตั้งแต่ 10 ถึง 500 บาท
  if ('price' in body && (!Number.isInteger(body.price) || (body.price as number) < 10 || (body.price as number) > 500)) throw new BadRequestException('price ต้องเป็นจำนวนเต็มตั้งแต่ 10 ถึง 500');
  // spicyLevel ต้องเป็นจำนวนเต็มตั้งแต่ 0 ถึง 5
  if ('spicyLevel' in body && (!Number.isInteger(body.spicyLevel) || (body.spicyLevel as number) < 0 || (body.spicyLevel as number) > 5)) throw new BadRequestException('spicyLevel ต้องเป็นจำนวนเต็มตั้งแต่ 0 ถึง 5');
  // ส่งค่าที่เช็กแล้วให้ controller ส่งต่อไป service
  return body as Partial<CreateMenuDto>;
}

// ผูกเส้นทางทั้งหมดใน controller นี้ไว้ใต้ /v1/menus
@Controller({ path: 'menus', version: '2' })
export class MenusController {
  // NestJS ส่ง MenusService ที่สร้างไว้มาให้ controller ใช้
  constructor(private readonly service: MenusService) {}

  // GET /v1/menus อ่านรายการทั้งหมด กรองได้ด้วย shop และ maxPrice
  @Get()
  findAll(@Query('shop') shop?: string, @Query('maxPrice') maxPrice?: string, @Query('page') page = '1', @Query('limit') limit = '10') {
    // แปลง query string maxPrice เป็นตัวเลข และเช็กว่าเป็นจำนวนเต็มไม่ติดลบ
    // เช็กรูปแบบข้อความก่อนแปลง เพราะ Number('') จะได้ 0 ซึ่งไม่ควรถือว่าเป็นค่าที่ส่งถูกต้อง
    if (maxPrice !== undefined && !/^\d+$/.test(maxPrice)) throw new BadRequestException('maxPrice ต้องเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป');
    // หลังเช็กรูปแบบแล้วจึงแปลงเป็น number; ถ้าไม่ส่ง query นี้ให้ค่าเป็น undefined
    const priceNumber = maxPrice === undefined ? undefined : Number(maxPrice);
    // แปลง page และ limit จากข้อความใน URL เป็นตัวเลข
    const pageNumber = Number(page);
    const limitNumber = Number(limit);
    // page เริ่มที่ 1 และต้องเป็นจำนวนเต็ม
    if (!Number.isInteger(pageNumber) || pageNumber < 1) throw new BadRequestException('page ต้องเป็นจำนวนเต็มตั้งแต่ 1 ขึ้นไป');
    // limit ต้องเป็นจำนวนเต็มระหว่าง 1 ถึง 50
    if (!Number.isInteger(limitNumber) || limitNumber < 1 || limitNumber > MAX_LIMIT) throw new BadRequestException(`limit ต้องอยู่ระหว่าง 1 ถึง ${MAX_LIMIT}`);
    // ส่งตัวกรองและค่าหน้าไปให้ service ค้นและจัดรูปผลลัพธ์
    return this.service.findAll(shop, priceNumber, pageNumber, limitNumber);
  }

  // GET /v1/menus/search ค้นจากชื่ออาหารและชื่อร้าน
  @Get('search')
  search(@Query('q') q?: string, @Query('page') page = '1', @Query('limit') limit = '10') {
    // q ที่หายไปหรือมีแต่ช่องว่างไม่ใช่คำค้นที่ใช้ได้
    if (!q?.trim()) throw new BadRequestException('กรุณาส่งคำค้น q');
    // เช็ก page และ limit เหมือนกับรายการทั้งหมด
    const pageNumber = Number(page);
    const limitNumber = Number(limit);
    if (!Number.isInteger(pageNumber) || pageNumber < 1) throw new BadRequestException('page ต้องเป็นจำนวนเต็มตั้งแต่ 1 ขึ้นไป');
    if (!Number.isInteger(limitNumber) || limitNumber < 1 || limitNumber > MAX_LIMIT) throw new BadRequestException(`limit ต้องอยู่ระหว่าง 1 ถึง ${MAX_LIMIT}`);
    // ขอผลหาทั้งหมดจาก service แล้วค่อยเลือกเฉพาะหน้าที่ร้องขอ
    const matches = this.service.search(q.trim());
    const start = (pageNumber - 1) * limitNumber;
    // ส่งรายการหน้านี้พร้อม meta ที่อธิบายจำนวนผลหาทั้งหมด
    return { data: matches.slice(start, start + limitNumber), meta: { page: pageNumber, limit: limitNumber, total: matches.length, totalPages: Math.ceil(matches.length / limitNumber) } };
  }

  // GET /v1/menus/:id อ่านรายการเดียว และ ParseIntPipe เช็กว่า id เป็นเลขจำนวนเต็ม
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) { return this.service.findOne(id); }

  // POST /v1/menus เช็ก body ก่อนสร้าง และ NestJS ตอบสถานะ 201 โดยอัตโนมัติ
  @Post()
  create(@Body() body: unknown) { return this.service.create(validateBody(body, false) as CreateMenuDto); }

  // PATCH /v1/menus/:id เช็กเฉพาะช่องที่ส่งมา แล้วปรับปรุงรายการเดิม
  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() body: unknown) { return this.service.update(id, validateBody(body, true) as UpdateMenuDto); }

  // DELETE /v1/menus/:id ลบรายการและตั้งค่าให้ตอบ 204 โดยไม่มีเนื้อหา
  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): void { this.service.remove(id); }
}
