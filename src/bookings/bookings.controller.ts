// ดึงเครื่องมือ NestJS มาใช้รับ request และตอบกลับเมื่อข้อมูลไม่โอเค
import { BadRequestException, Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
// ดึง service สำหรับดูแลลิสต์การจอง
import { BookingsService } from './bookings.service.js';
// DTO แยกรูปแบบข้อมูลที่ใช้สร้างและแก้ไขรายการจอง
import { CreateBookingDto } from './dto/create-booking.dto.js';
import { UpdateBookingDto } from './dto/update-booking.dto.js';

// รายชื่อห้องที่อนุญาต
const ROOMS = ['R301', 'R302', 'R401', 'R402'] as const;
// จำนวนรายการสูงสุดต่อหน้า
const MAX_LIMIT = 50;
// เช็กวันที่ว่ามีรูปแบบ YYYY-MM-DD และเป็นวันที่จริงบนปฏิทินหรือไม่

function isValidDate(value: unknown): value is string {
  // ถ้าไม่ใช่ข้อความหรือไม่ตรงรูปแบบปี-เดือน-วัน ให้ถือว่าไม่ถูกต้อง
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  // แยกปี เดือน และวันออกมาเป็นตัวเลข
  const [year, month, day] = value.split('-').map(Number);
  // สร้างวันที่ด้วย UTC เพื่อเลี่ยงผลต่างเขตเวลาของเครื่อง
  const date = new Date(Date.UTC(year, month - 1, day));
  // เช็กย้อนกลับเพื่อป้องกันวันที่ที่ไม่มีจริง เช่น 2026-02-30
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

// เช็ก body ก่อนดึงไปสร้างหรือแก้การจอง
function validateBody(value: unknown, partial: boolean): Partial<CreateBookingDto> {
  // body ต้องเป็น object JSON ไม่ใช่ null หรือ array
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new BadRequestException('Body ต้องเป็น JSON object');
  // ระบุชนิด object ให้ TypeScript เข้าถึงแต่ละช่องได้
  const body = value as Record<string, unknown>;
  // ช่องที่อนุญาตให้คนเรียก API ส่ง
  const allowed = ['room', 'bookedBy', 'date', 'startHour', 'hours'];
  // ถ้าส่งช่องที่ API ไม่รู้จักมา ก็แจ้งว่า request นี้ใช้ไม่ได้
  for (const key of Object.keys(body)) if (!allowed.includes(key)) throw new BadRequestException(`ไม่รู้จักฟิลด์ ${key}`);
  // POST ต้องมีข้อมูลครบ ส่วน PATCH ไม่จำเป็นต้องส่งทุกช่อง
  if (!partial && allowed.some((key) => !(key in body))) throw new BadRequestException('POST ต้องส่ง room, bookedBy, date, startHour และ hours ให้ครบ');
  // PATCH ต้องมีอย่างน้อยหนึ่งช่องให้แก้
  if (partial && Object.keys(body).length === 0) throw new BadRequestException('PATCH ต้องส่งฟิลด์ที่ต้องการแก้อย่างน้อยหนึ่งฟิลด์');
  // room ต้องเป็นหนึ่งในห้องที่ตั้งค่า
  if ('room' in body && (typeof body.room !== 'string' || !ROOMS.includes(body.room as (typeof ROOMS)[number]))) throw new BadRequestException(`room ต้องเป็น ${ROOMS.join(', ')}`);
  // bookedBy ต้องเป็นข้อความยาว 1 ถึง 80 ตัวอักษร
  if ('bookedBy' in body && (typeof body.bookedBy !== 'string' || body.bookedBy.length < 1 || body.bookedBy.length > 80)) throw new BadRequestException('bookedBy ต้องยาว 1 ถึง 80 อักขระ');
  // date ต้องเป็นวันจริงในรูปแบบ YYYY-MM-DD
  if ('date' in body && !isValidDate(body.date)) throw new BadRequestException('date ต้องเป็นวันที่จริงรูปแบบ YYYY-MM-DD');
  // startHour ต้องเป็นจำนวนเต็มตั้งแต่ 8 ถึง 18
  if ('startHour' in body && (!Number.isInteger(body.startHour) || (body.startHour as number) < 8 || (body.startHour as number) > 18)) throw new BadRequestException('startHour ต้องเป็นจำนวนเต็มตั้งแต่ 8 ถึง 18');
  // hours ต้องเป็นจำนวนเต็มตั้งแต่ 1 ถึง 4
  if ('hours' in body && (!Number.isInteger(body.hours) || (body.hours as number) < 1 || (body.hours as number) > 4)) throw new BadRequestException('hours ต้องเป็นจำนวนเต็มตั้งแต่ 1 ถึง 4');
  // ส่งค่าที่ผ่านการเช็กกลับไปให้ controller ใช้
  return body as Partial<CreateBookingDto>;
}

// ตั้งค่า prefix ของทุกเส้นทางเป็น /v2/bookings
@Controller({ path: 'bookings', version: '2' })
export class BookingsController {
  // รับ service จาก NestJS ผ่าน constructor
  constructor(private readonly service: BookingsService) {}

  // GET /v2/bookings รับตัวกรอง room/date และค่าหน้า
  @Get()
  findAll(@Query('room') room?: string, @Query('date') date?: string, @Query('page') page = '1', @Query('limit') limit = '10') {
    // เช็กว่าห้องที่ส่งมาอยู่ในรายชื่อที่อนุญาต
    if (room && !ROOMS.includes(room as (typeof ROOMS)[number])) throw new BadRequestException(`room ต้องเป็น ${ROOMS.join(', ')}`);
    // query date ต้องเป็นวันที่จริงเหมือนกับ date ใน body
    if (date !== undefined && !isValidDate(date)) throw new BadRequestException('date ต้องเป็นวันที่จริงรูปแบบ YYYY-MM-DD');
    // query string เป็นข้อความ จึงแปลงเป็นตัวเลขก่อนคิดหน้า
    const pageNumber = Number(page);
    const limitNumber = Number(limit);
    // page ต้องเป็นจำนวนเต็มเริ่มต้นที่ 1
    if (!Number.isInteger(pageNumber) || pageNumber < 1) throw new BadRequestException('page ต้องเป็นจำนวนเต็มตั้งแต่ 1 ขึ้นไป');
    // limit ต้องเป็นจำนวนเต็ม 1 ถึง 50
    if (!Number.isInteger(limitNumber) || limitNumber < 1 || limitNumber > MAX_LIMIT) throw new BadRequestException(`limit ต้องอยู่ระหว่าง 1 ถึง ${MAX_LIMIT}`);
    // ส่งตัวกรองและ pagination ให้ service ทำงานกับข้อมูล
    return this.service.findAll(room, date, pageNumber, limitNumber);
  }

  // GET /v1/bookings/search ค้นจากชื่อผู้จอง
  @Get('search')
  search(@Query('q') q?: string, @Query('page') page = '1', @Query('limit') limit = '10') {
    // ต้องมีคำค้นที่ไม่ใช่ช่องว่าง
    if (!q?.trim()) throw new BadRequestException('กรุณาส่งคำค้น q');
    // แปลงและเช็กค่าหน้า
    const pageNumber = Number(page);
    const limitNumber = Number(limit);
    if (!Number.isInteger(pageNumber) || pageNumber < 1) throw new BadRequestException('page ต้องเป็นจำนวนเต็มตั้งแต่ 1 ขึ้นไป');
    if (!Number.isInteger(limitNumber) || limitNumber < 1 || limitNumber > MAX_LIMIT) throw new BadRequestException(`limit ต้องอยู่ระหว่าง 1 ถึง ${MAX_LIMIT}`);
    // ขอผลหาจาก service และเลือกเฉพาะรายการในหน้าที่ร้องขอ
    const matches = this.service.search(q.trim());
    const start = (pageNumber - 1) * limitNumber;
    // ส่ง data และ meta กลับตามรูปแบบ pagination
    return { data: matches.slice(start, start + limitNumber), meta: { page: pageNumber, limit: limitNumber, total: matches.length, totalPages: Math.ceil(matches.length / limitNumber) } };
  }

  // GET /v1/bookings/:id แปลง id เป็นจำนวนเต็มก่อนเรียก service
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) { return this.service.findOne(id); }

  // POST เพิ่มข้อมูลใหม่ โดยเช็กความถูกต้องก่อนส่งเข้า service
  @Post()
  create(@Body() body: unknown) { return this.service.create(validateBody(body, false) as CreateBookingDto); }

  // PATCH แก้บางช่องของรายการที่มี id นี้
  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() body: unknown) { return this.service.update(id, validateBody(body, true) as UpdateBookingDto); }

  // DELETE ลบรายการ และตั้งสถานะตอบกลับเป็น 204 ไม่มีเนื้อหา
  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): void { this.service.remove(id); }
}
