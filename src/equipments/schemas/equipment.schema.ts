import { z } from 'zod';

export const EquipmentTypeSchema = z.enum([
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

export const CreateEquipmentSchema = z
    .object({
        name: z.string().trim().min(1, 'ต้องระบุชื่ออุปกรณ์').max(120),
        type: EquipmentTypeSchema,
        status: EquipmentStatusSchema,
        pricePerDay: z.number().int().min(0).max(5000),
        year: z.number().int().min(2550).max(2569),
    })
    .refine(
        (equipment) =>
            equipment.status !== 'repair' || equipment.pricePerDay === 0,
        {
            message: "ถ้า status เป็น 'repair' ค่า pricePerDay ต้องเป็น 0",
            path: ['pricePerDay'],
        },
    );
export type CreateEquipmentDto = z.infer<typeof CreateEquipmentSchema>;