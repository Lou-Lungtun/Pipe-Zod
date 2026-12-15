import { z } from 'zod';

// จำกัดหมวดเมนูให้ตรงกับข้อมูลที่ระบบรองรับ
export const MenuCategorySchema = z.enum(['rice', 'noodle', 'drink', 'dessert']);

// ฟิลด์พื้นฐานใช้ร่วมกันระหว่าง POST และ PATCH; strict ปฏิเสธ key ที่ไม่มีใน schema
const MenuFieldsSchema = z.object({
  name: z.string().trim().min(1, 'ต้องระบุชื่อเมนู').max(120),
  shop: z.string().trim().min(1, 'ต้องระบุชื่อร้าน').max(60),
  category: MenuCategorySchema,
  price: z.number().int().min(10).max(500),
  spicyLevel: z.number().int().min(0).max(5),
}).strict();

// POST ตรวจทุกช่อง และบังคับให้เครื่องดื่ม/ของหวานมีระดับความเผ็ดเป็นศูนย์
export const CreateMenuSchema = MenuFieldsSchema.refine(
  (menu) => !['drink', 'dessert'].includes(menu.category) || menu.spicyLevel === 0,
  {
    message: "ถ้า category เป็น 'drink' หรือ 'dessert' spicyLevel ต้องเป็น 0",
    path: ['spicyLevel'],
  },
);
export type CreateMenuDto = z.infer<typeof CreateMenuSchema>;

// PATCH รับบางช่องได้แต่ต้องมีอย่างน้อยหนึ่งช่อง
// ถ้าส่ง category เป็น drink/dessert ต้องส่ง spicyLevel เป็น 0 มาด้วย
// service ตรวจชุดค่าหลัง merge เพื่อครอบคลุมการแก้ spicyLevel อย่างเดียว
export const UpdateMenuSchema = MenuFieldsSchema.partial()
  .refine((menu) => Object.keys(menu).length > 0, {
    message: 'ต้องส่งข้อมูลที่ต้องการแก้อย่างน้อย 1 ช่อง',
  })
  .refine(
    (menu) => !menu.category || !['drink', 'dessert'].includes(menu.category) || menu.spicyLevel === 0,
    {
      message: "ถ้า category เป็น 'drink' หรือ 'dessert' spicyLevel ต้องเป็น 0",
      path: ['spicyLevel'],
    },
  );
export type UpdateMenuDto = z.infer<typeof UpdateMenuSchema>;

// Query ใช้ category, shop และ maxPrice เป็นตัวกรอง พร้อม page/limit สำหรับแบ่งหน้า
// maxPrice รับเป็นข้อความจาก URL แล้วแปลงเป็น number ก่อนส่งให้ service
export const QueryMenusSchema = z.object({
  category: MenuCategorySchema.optional(),
  // คงตัวกรองร้านเดิมของ API ไว้ พร้อมเพิ่ม category ตามใบงาน
  shop: z.string().trim().min(1).optional(),
  maxPrice: z.string().min(1).regex(/^\d+$/).transform(Number)
    .pipe(z.number().int().min(0)).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});
export type QueryMenusDto = z.infer<typeof QueryMenusSchema>;
