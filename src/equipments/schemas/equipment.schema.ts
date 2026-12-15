import { z } from 'zod';

export const EquipmentCategorySchema = z.enum([
    'camera',
    'laptop',
    'sensor',
    'projector',
]);

export const EquipmentStatusSchema = z.enum([
    'available',
    'borrowed',
    'repair',
]);

// กำหนดรูปร่างข้อมูลของอุปกรณ์แต่ละรายการ
const EquipmentFieldsSchema = z.object({
        name: z.string().trim().min(1, 'ต้องระบุชื่ออุปกรณ์').max(120),
        category: EquipmentCategorySchema,
        status: EquipmentStatusSchema,
        pricePerDay: z.number().int().min(0).max(5000),
        year: z.number().int().min(2550).max(2569),
    }).strict();

// POST รับข้อมูลอุปกรณ์ใหม่ทั้งหมด และตรวจ repair/ราคา
export const CreateEquipmentSchema = EquipmentFieldsSchema.refine(
        (equipment) =>
            equipment.status !== 'repair' || equipment.pricePerDay === 0,
        {
            message: "ถ้า status เป็น 'repair' ค่า pricePerDay ต้องเป็น 0",
            path: ['pricePerDay'],
        },
    );
export type CreateEquipmentDto = z.infer<typeof CreateEquipmentSchema>;

// PATCH รับเฉพาะช่องที่ต้องการแก้และห้าม body ว่าง
// service ตรวจ rule repair/ราคาอีกครั้งหลังรวมค่ากับข้อมูลอุปกรณ์เดิม
export const UpdateEquipmentSchema = EquipmentFieldsSchema.partial()
    .strict()
    .refine((equipment) => Object.keys(equipment).length > 0, {
        message: 'ต้องส่งข้อมูลที่ต้องการแก้อย่างน้อย 1 ช่อง',
    });
export type UpdateEquipmentDto = z.infer<typeof UpdateEquipmentSchema>;

// Query ของ GET รับหมวด/สถานะเป็นตัวกรอง และแปลง page/limit จากข้อความเป็นตัวเลข
// ถ้าไม่ส่ง page หรือ limit จะใช้ค่าเริ่มต้น 1 และ 10
export const QueryEquipmentsSchema = z.object({
    category: EquipmentCategorySchema.optional(),
    status: EquipmentStatusSchema.optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(10),
});
export type QueryEquipmentsDto = z.infer<typeof QueryEquipmentsSchema>;
