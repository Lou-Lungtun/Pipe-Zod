// DTO สำหรับแก้เมนู; ทุกช่องไม่บังคับเพราะ PATCH แก้เพียงบางค่าได้
export class UpdateMenuDto {
  // ชื่อเมนูใหม่ (ถ้าส่งมา)
  name?: string;
  // ชื่อร้านใหม่ (ถ้าส่งมา)
  shop?: string;
  // หมวดหมู่ใหม่ (ถ้าส่งมา)
  category?: 'rice' | 'noodle' | 'drink' | 'dessert';
  // ราคาใหม่ (ถ้าส่งมา)
  price?: number;
  // ระดับความเผ็ดใหม่ (ถ้าส่งมา)
  spicyLevel?: number;
}
