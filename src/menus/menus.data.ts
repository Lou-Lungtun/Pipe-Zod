// บอก TypeScript ว่าเมนูหนึ่งอันมีช่องอะไรบ้าง และแต่ละช่องเก็บค่าแบบไหน
export type Menu = {
  id: number; // หมายเลขประจำเมนู
  name: string; // ชื่ออาหารหรือเครื่องดื่ม
  shop: string; // ชื่อร้านที่ขาย
  category: 'rice' | 'noodle' | 'drink' | 'dessert'; // หมวดหมู่ที่อนุญาต
  price: number; // ราคาต่อรายการ
  spicyLevel: number; // ระดับความเผ็ดตั้งแต่ 0 ถึง 5
};

// ลิสต์ข้อมูลเริ่มต้นแยกไฟล์ตามโจทย์ มี id ตั้งแต่ 1 ถึง 10
export const menus: Menu[] = [
  { id: 1, name: 'ข้าวกะเพราไก่', shop: 'ครัวป้าแดง', category: 'rice', price: 50, spicyLevel: 3 },
  { id: 2, name: 'ข้าวผัดไข่', shop: 'ครัวป้าแดง', category: 'rice', price: 45, spicyLevel: 0 },
  { id: 3, name: 'ก๋วยเตี๋ยวหมู', shop: 'เส้นใหญ่', category: 'noodle', price: 55, spicyLevel: 1 },
  { id: 4, name: 'ผัดไทยกุ้งสด', shop: 'เส้นใหญ่', category: 'noodle', price: 70, spicyLevel: 2 },
  { id: 5, name: 'ชาเย็น', shop: 'หวานใจ', category: 'drink', price: 30, spicyLevel: 0 },
  { id: 6, name: 'กาแฟเย็น', shop: 'หวานใจ', category: 'drink', price: 40, spicyLevel: 0 },
  { id: 7, name: 'บัวลอย', shop: 'ขนมไทย', category: 'dessert', price: 35, spicyLevel: 0 },
  { id: 8, name: 'ลอดช่อง', shop: 'ขนมไทย', category: 'dessert', price: 30, spicyLevel: 0 },
  { id: 9, name: 'ข้าวมันไก่', shop: 'จานด่วน', category: 'rice', price: 60, spicyLevel: 1 },
  { id: 10, name: 'น้ำมะนาว', shop: 'หวานใจ', category: 'drink', price: 25, spicyLevel: 0 },
];
