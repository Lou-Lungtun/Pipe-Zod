import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import { BookingsService } from './bookings.service.js';
import {
  CreateBookingSchema,
  QueryBookingsSchema,
  UpdateBookingSchema,
  type CreateBookingDto,
  type QueryBookingsDto,
  type UpdateBookingDto,
} from './schemas/booking.schema.js';

// ตั้ง prefix เป็น /v1/bookings ให้ตรงกับ URL ในใบงาน
@Controller({ path: 'bookings', version: '1' })
export class BookingsController {
  constructor(private readonly service: BookingsService) {}

  // GET ตรวจ room, date และ pagination ด้วย Zod
  @Get()
  findAll(
    @Query(new ZodValidationPipe(QueryBookingsSchema))
    query: QueryBookingsDto,
  ) {
    return this.service.findAll(
      query.room,
      query.date,
      query.page,
      query.limit,
    );
  }

  // ค้นหาด้วยชื่อผู้จอง พร้อม pagination
  @Get('search')
  search(
    @Query('q') q?: string,
    @Query('page') page = '1',
    @Query('limit') limit = '10',
  ) {
    if (!q?.trim()) throw new BadRequestException('กรุณาส่งคำค้น q');
    const pageNumber = Number(page);
    const limitNumber = Number(limit);
    if (!Number.isInteger(pageNumber) || pageNumber < 1) {
      throw new BadRequestException('page ต้องเป็นจำนวนเต็มตั้งแต่ 1 ขึ้นไป');
    }
    if (!Number.isInteger(limitNumber) || limitNumber < 1 || limitNumber > 50) {
      throw new BadRequestException('limit ต้องเป็นจำนวนเต็มตั้งแต่ 1 ถึง 50');
    }

    const matches = this.service.search(q.trim());
    const start = (pageNumber - 1) * limitNumber;
    return {
      data: matches.slice(start, start + limitNumber),
      meta: {
        page: pageNumber,
        limit: limitNumber,
        total: matches.length,
        totalPages: Math.ceil(matches.length / limitNumber),
      },
    };
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  // POST ตรวจ body รวมถึงวันที่จริงและช่วงเวลาจองก่อนบันทึก
  @Post()
  create(
    @Body(new ZodValidationPipe(CreateBookingSchema)) dto: CreateBookingDto,
  ) {
    return this.service.create(dto);
  }

  // PATCH ตรวจช่องที่ส่งมา; service จะตรวจ rule อีกครั้งหลังรวมกับข้อมูลเดิม
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body(new ZodValidationPipe(UpdateBookingSchema)) dto: UpdateBookingDto,
  ) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): void {
    this.service.remove(id);
  }
}
