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
import { EquipmentsService } from './equipments.service.js';
import {
  CreateEquipmentSchema,
  QueryEquipmentsSchema,
  UpdateEquipmentSchema,
  type CreateEquipmentDto,
  type QueryEquipmentsDto,
  type UpdateEquipmentDto,
} from './schemas/equipment.schema.js';

// ตั้ง prefix เป็น /v1/equipments ให้ตรงกับ URL ในใบงาน
@Controller({ path: 'equipments', version: '1' })
export class EquipmentsController {
  constructor(private readonly service: EquipmentsService) {}

  // GET ใช้ Zod แปลงและตรวจ category, status, page และ limit จาก query string
  @Get()
  findAll(
    @Query(new ZodValidationPipe(QueryEquipmentsSchema))
    query: QueryEquipmentsDto,
  ) {
    return this.service.findAll(
      { category: query.category, status: query.status },
      query.page,
      query.limit,
    );
  }

  // ค้นหาจากชื่ออุปกรณ์ พร้อม pagination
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

  // POST ตรวจข้อมูลทั้งหมดด้วย schema ก่อนส่งเข้า service
  @Post()
  create(
    @Body(new ZodValidationPipe(CreateEquipmentSchema)) dto: CreateEquipmentDto,
  ) {
    return this.service.create(dto);
  }

  // PATCH ตรวจเฉพาะช่องที่ส่งมา และต้องมีอย่างน้อยหนึ่งช่อง
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body(new ZodValidationPipe(UpdateEquipmentSchema)) dto: UpdateEquipmentDto,
  ) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  // DELETE ส่ง status code 204 ถ้าไม่มีเนื้อหา
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): void {
    this.service.remove(id);
  }
}
