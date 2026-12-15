// ดึงเครื่องมือสร้าง service และ error 404 ของ NestJS มาใช้
import { Injectable, NotFoundException } from '@nestjs/common';
// ดึงชนิด Booking และข้อมูลเริ่มต้นจากไฟล์ data
import { Booking, bookings } from './bookings.data.js';
import { parseWithZod } from '../common/pipes/zod-validation.pipe.js';
import { CreateBookingSchema } from './schemas/booking.schema.js';
import type { CreateBookingDto, UpdateBookingDto } from './schemas/booking.schema.js';

// Injectable ให้ NestJS ดูแลสร้าง service นี้
@Injectable()
export class BookingsService {
  // ทำสำเนาลิสต์ต้นฉบับไว้เก็บการเปลี่ยนแปลงระหว่างที่โปรแกรมทำงาน
  private items: Booking[] = [...bookings];
  // id ถัดไปเริ่มที่ 11 เพราะข้อมูลตัวอย่างมี 10 รายการ
  private nextId = 11;

  // อ่านรายการจองโดยกรองจาก room และ date ได้
  findAll(room: string | undefined, date: string | undefined, page: number, limit: number) {
    // เมื่อส่ง room และ date พร้อมกัน รายการต้องตรงกับทั้งสองเงื่อนไข
    const filtered = this.items.filter((booking) =>
      (!room || booking.room === room) && (!date || booking.date === date),
    );
    // หา index แรกของหน้าที่ต้องการ
    const start = (page - 1) * limit;
    // ส่งเฉพาะรายการในหน้าที่ขอ และสรุปจำนวนทั้งหมดไว้ใน meta
    return {
      data: filtered.slice(start, start + limit),
      meta: { page, limit, total: filtered.length, totalPages: Math.ceil(filtered.length / limit) },
    };
  }

  // หาการจองจากชื่อผู้จอง
  search(q: string): Booking[] {
    // ทำคำค้นเป็นตัวพิมพ์เล็กเพื่อหาแบบไม่สนตัวพิมพ์ใหญ่เล็ก
    const keyword = q.toLowerCase();
    // เลือกรายการที่ชื่อผู้จองมีคำค้นอยู่
    return this.items.filter((booking) => booking.bookedBy.toLowerCase().includes(keyword));
  }

  // อ่านข้อมูลการจองจากหมายเลข id
  findOne(id: number): Booking {
    // ค้นรายการที่มี id ตรงกัน
    const booking = this.items.find((item) => item.id === id);
    // หากไม่มีรายการ ให้ส่ง HTTP 404 กลับ
    if (!booking) throw new NotFoundException(`ไม่พบการจองรหัส ${id}`);
    // ส่งรายการที่เจอ
    return booking;
  }

  // สร้างการจองใหม่และให้ server ตั้งค่า id
  create(input: CreateBookingDto): Booking {
    // รวม id ใหม่เข้ากับช่องที่คนเรียก API ส่งมา
    const booking: Booking = { id: this.nextId++, ...input };
    // เก็บรายการใหม่นี้ต่อท้ายลิสต์
    this.items.push(booking);
    // ส่งรายการที่สร้างให้คนที่เรียก API
    return booking;
  }

  // แก้ไขเฉพาะช่องที่คนเรียก API ส่งมา
  update(id: number, changes: UpdateBookingDto): Booking {
    // ค้นข้อมูลก่อน ถ้าไม่พบจะได้ 404
    const booking = this.findOne(id);
    // ตรวจเวลาหลังรวม เพื่อไม่ให้ PATCH ทำให้เวลาสิ้นสุดเกิน 20:00
    const validated = parseWithZod(CreateBookingSchema, {
      room: booking.room,
      bookedBy: booking.bookedBy,
      date: booking.date,
      startHour: booking.startHour,
      hours: booking.hours,
      ...changes,
    });
    Object.assign(booking, validated);
    // ส่งค่าหลังแก้ไข
    return booking;
  }

  // ลบรายการจองด้วย id
  remove(id: number): void {
    // ค้นรายการก่อนเพื่อให้ตอบ 404 หาก id ไม่มีจริง
    const booking = this.findOne(id);
    // splice ลบรายการที่ตำแหน่งของ booking ออกจากลิสต์
    this.items.splice(this.items.indexOf(booking), 1);
  }
}
