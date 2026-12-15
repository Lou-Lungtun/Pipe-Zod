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
import { MenusService } from './menus.service.js';
import {
  CreateMenuSchema,
  QueryMenusSchema,
  UpdateMenuSchema,
  type CreateMenuDto,
  type QueryMenusDto,
  type UpdateMenuDto,
} from './schemas/menu.schema.js';

// ตั้ง prefix เป็น /v1/menus ให้ตรงกับ URL ในใบงาน
@Controller({ path: 'menus', version: '1' })
export class MenusController {
  constructor(private readonly service: MenusService) {}

  // GET ตรวจ category, maxPrice และ pagination ด้วย Zod
  @Get()
  findAll(
    @Query(new ZodValidationPipe(QueryMenusSchema)) query: QueryMenusDto,
  ) {
    return this.service.findAll(
      query.category,
      query.shop,
      query.maxPrice,
      query.page,
      query.limit,
    );
  }

  // ค้นจากชื่ออาหารหรือชื่อร้าน พร้อม pagination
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

  // POST ตรวจ body ด้วย schema ก่อนสร้างเมนู
  @Post()
  create(@Body(new ZodValidationPipe(CreateMenuSchema)) dto: CreateMenuDto) {
    return this.service.create(dto);
  }

  // PATCH ตรวจเฉพาะช่องที่ส่งมา และปฏิเสธ body ว่าง
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body(new ZodValidationPipe(UpdateMenuSchema)) dto: UpdateMenuDto,
  ) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): void {
    this.service.remove(id);
  }
}
