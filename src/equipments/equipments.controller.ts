import {
  BadRequestException, Body, Controller, Delete, Get, HttpCode,
  Param, ParseIntPipe, Patch, Post, Query,
} from '@nestjs/common';
import { EquipmentsService } from './equipments.service.js';
// DTO แยกรูปแบบข้อมูลสร้างและแก้ไข เหมือนโครงสร้างที่ใช้ใน Books API
import { CreateEquipmentDto } from './dto/create-equipment.dto.js';
import { UpdateEquipmentDto } from './dto/update-equipment.dto.js';

const TYPES = ['camera', 'laptop', 'sensor', 'projector'] as const;
const STATUSES = ['available', 'borrowed', 'repair'] as const;
const MAX_LIMIT = 50;

// ฟังก์ชันนี้ช่วยเช็ก body ก่อนข้อมูลจะถูกส่งไปเพิ่มหรือแก้ใน service
function validateBody(value: unknown, partial: boolean): Partial<CreateEquipmentDto> {
  // รับเฉพาะ JSON object; null และ array ใช้เป็นข้อมูลอุปกรณ์ไม่ได้
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new BadRequestException('Body ต้องเป็น JSON object');
  }
  // ระบุรูปแบบ key/value ให้ TypeScript เช็กการเข้าถึง body ได้
  const body = value as Record<string, unknown>;
  // เก็บชื่อช่องที่ API อนุญาตให้ client ส่ง
  const allowed = ['name', 'type', 'status', 'pricePerDay', 'year'];
  // เช็กทุก key เพื่อป้องกันการส่งช่องแปลกปลอม เช่น id ที่ client ไม่ควรตั้งค่าเอง
  for (const key of Object.keys(body)) {
    if (!allowed.includes(key)) throw new BadRequestException(`ไม่รู้จักฟิลด์ ${key}`);
  }
  // ตอนสร้างต้องมีค่าทุกช่อง; ตอนแก้ไขส่งได้เฉพาะค่าที่ต้องการเปลี่ยน
  if (!partial && allowed.some((key) => !(key in body))) {
    throw new BadRequestException('POST ต้องส่ง name, type, status, pricePerDay และ year ให้ครบ');
  }
  // PATCH ที่ไม่ส่งอะไรมาเลยก็ไม่มีอะไรให้แก้ แบบนี้เลยตอบ 400
  if (partial && Object.keys(body).length === 0) {
    throw new BadRequestException('PATCH ต้องส่งฟิลด์ที่ต้องการแก้อย่างน้อยหนึ่งฟิลด์');
  }
  // เช็ก name เฉพาะเมื่อ body มี name เพื่อให้ PATCH แก้ช่องอื่นได้
  if ('name' in body && (typeof body.name !== 'string' || body.name.length < 1 || body.name.length > 120)) {
    throw new BadRequestException('name ต้องเป็นข้อความยาว 1 ถึง 120 อักขระ');
  }
  // เช็ก type ว่าเป็นหนึ่งในค่าที่โจทย์อนุญาต
  if ('type' in body && (typeof body.type !== 'string' || !TYPES.includes(body.type as (typeof TYPES)[number]))) {
    throw new BadRequestException(`type ต้องเป็น ${TYPES.join(', ')}`);
  }
  // เช็ก status ว่าเป็นหนึ่งในสถานะที่โจทย์อนุญาต
  if ('status' in body && (typeof body.status !== 'string' || !STATUSES.includes(body.status as (typeof STATUSES)[number]))) {
    throw new BadRequestException(`status ต้องเป็น ${STATUSES.join(', ')}`);
  }
  // เช็ก pricePerDay ว่าเป็นจำนวนเต็มและอยู่ในช่วงราคา
  if ('pricePerDay' in body && (!Number.isInteger(body.pricePerDay) || (body.pricePerDay as number) < 0 || (body.pricePerDay as number) > 5000)) {
    throw new BadRequestException('pricePerDay ต้องเป็นจำนวนเต็มตั้งแต่ 0 ถึง 5000');
  }
  // เช็กปี พ.ศ. ให้อยู่ในช่วงที่ตั้งค่า
  if ('year' in body && (!Number.isInteger(body.year) || (body.year as number) < 2550 || (body.year as number) > 2569)) {
    throw new BadRequestException('year ต้องเป็นจำนวนเต็มตั้งแต่ 2550 ถึง 2569');
  }
  // ส่ง body หลังเช็ก เพื่อให้ controller ส่งต่อไป service
  return body as Partial<CreateEquipmentDto>;
}

// ผูกเส้นทางทั้งหมดใน controller นี้ไว้ใต้ /v2/equipments
@Controller({ path: 'equipments', version: '2' })
export class EquipmentsController {
  constructor(private readonly service: EquipmentsService) {}

  // GET /v2/equipments รับตัวกรองและ pagination จาก query string
  @Get()
  findAll(
    @Query('type') type?: string,
    @Query('status') status?: string,
    @Query('page') page = '1',
    @Query('limit') limit = '10',
  ) {
    // เช็กเฉพาะเมื่อมีการส่ง query มา แม้ส่งค่าว่างมาก็ต้องตอบ 400
    if (type !== undefined && !TYPES.includes(type as (typeof TYPES)[number])) throw new BadRequestException(`type ต้องเป็น ${TYPES.join(', ')}`);
    // เช็ก status ด้วยกติกาเดียวกัน เพื่อไม่ให้ค่าที่ส่งผิดถูกมองข้าม
    if (status !== undefined && !STATUSES.includes(status as (typeof STATUSES)[number])) throw new BadRequestException(`status ต้องเป็น ${STATUSES.join(', ')}`);
    const pageNumber = Number(page);
    const limitNumber = Number(limit);
    if (!Number.isInteger(pageNumber) || pageNumber < 1) throw new BadRequestException('page ต้องเป็นจำนวนเต็มตั้งแต่ 1 ขึ้นไป');
    if (!Number.isInteger(limitNumber) || limitNumber < 1 || limitNumber > MAX_LIMIT) throw new BadRequestException(`limit ต้องเป็นจำนวนเต็มตั้งแต่ 1 ถึง ${MAX_LIMIT}`);
    return this.service.findAll({ type, status }, pageNumber, limitNumber);
  }

  // วาง search ไว้ก่อน :id เพื่อให้คำว่า search ถูกจับเป็นเส้นทางหา
  @Get('search')
  search(
    @Query('q') q?: string,
    @Query('page') page = '1',
    @Query('limit') limit = '10',
  ) {
    if (!q?.trim()) throw new BadRequestException('กรุณาส่งคำค้น q');
    const pageNumber = Number(page);
    const limitNumber = Number(limit);
    if (!Number.isInteger(pageNumber) || pageNumber < 1) throw new BadRequestException('page ต้องเป็นจำนวนเต็มตั้งแต่ 1 ขึ้นไป');
    if (!Number.isInteger(limitNumber) || limitNumber < 1 || limitNumber > MAX_LIMIT) throw new BadRequestException(`limit ต้องเป็นจำนวนเต็มตั้งแต่ 1 ถึง ${MAX_LIMIT}`);
    const matches = this.service.search(q.trim());
    const start = (pageNumber - 1) * limitNumber;
    return {
      data: matches.slice(start, start + limitNumber),
      meta: { page: pageNumber, limit: limitNumber, total: matches.length, totalPages: Math.ceil(matches.length / limitNumber) },
    };
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    // ParseIntPipe แปลง id ใน URL เป็นจำนวนเต็ม; service หารายการหรือส่ง 404
    return this.service.findOne(id);
  }

  @Post()
  create(@Body() body: unknown) {
    // @Body รับ JSON; false บอก validator ว่าการสร้างต้องมีทุกช่อง
    const validInput = validateBody(body, false) as CreateEquipmentDto;
    // ส่งค่าที่ผ่านการเช็กไปให้ service เพิ่มลงลิสต์
    return this.service.create(validInput);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() body: unknown) {
    // true บอก validator ว่า PATCH ส่งมาเฉพาะช่องที่ต้องการแก้ได้
    return this.service.update(id, validateBody(body, true) as UpdateEquipmentDto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): void {
    // service ลบข้อมูล; @HttpCode(204) ทำให้ response ไม่มีเนื้อหา
    this.service.remove(id);
  }
}
