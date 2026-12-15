import {
  BadRequestException,
  Injectable,
  type PipeTransform,
} from '@nestjs/common';
import { z } from 'zod';

// ตรวจค่าได้ทั้งก่อนเข้า controller และหลัง service รวมค่าที่ส่งมากับข้อมูลเดิม
export function parseWithZod<T extends z.ZodType>(
  schema: T,
  value: unknown,
): z.output<T> {
  // safeParse คืนผลการตรวจแทนการ throw ทันที เพื่อให้จัดรูปแบบ error เองได้
  const result = schema.safeParse(value);

  if (!result.success) {
    // ย่อ issue ของ Zod ให้เหลือชื่อช่องและข้อความที่อธิบายสาเหตุ
    const errors = result.error.issues.map((issue) => ({
      field: issue.path.length > 0 ? issue.path.join('.') : 'body',
      message: issue.message,
    }));

    // ข้อมูลผิดรูปแบบจะตอบกลับเป็น HTTP 400
    throw new BadRequestException({
      statusCode: 400,
      message: 'ข้อมูลที่ส่งมาไม่ถูกต้อง',
      errors,
    });
  }

  // คืนค่าที่ Zod ตรวจและแปลงแล้ว เช่น trim, coerce หรือ default
  return result.data;
}

@Injectable()
export class ZodValidationPipe<T extends z.ZodType>
  implements PipeTransform<unknown, z.output<T>>
{
  // รับ schema ที่ controller เลือกใช้กับ body หรือ query
  constructor(private readonly schema: T) {}

  // Nest เรียก transform ก่อนส่งค่าที่ตรวจแล้วให้ route handler
  transform(value: unknown): z.output<T> {
    return parseWithZod(this.schema, value);
  }
}
