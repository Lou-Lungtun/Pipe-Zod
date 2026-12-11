// DTO ตั้งค่าข้อมูลที่ client ต้องส่งเมื่อเพิ่มเมนูใหม่
export class CreateMenuDto {
  // ชื่ออาหารหรือเครื่องดื่ม ยาว 1 ถึง 120 ตัวอักษร
  name: string;
  // ชื่อร้าน ยาว 1 ถึง 60 ตัวอักษร
  shop: string;
  // หมวดหมู่อาหารที่โจทย์อนุญาต
  category: 'rice' | 'noodle' | 'drink' | 'dessert';
  // ราคาเป็นจำนวนเต็มตั้งแต่ 10 ถึง 500 บาท
  price: number;
  // ระดับความเผ็ดเป็นจำนวนเต็มตั้งแต่ 0 ถึง 5
  spicyLevel: number;
}
