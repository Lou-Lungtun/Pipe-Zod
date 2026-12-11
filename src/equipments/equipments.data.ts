// ตั้งค่ารูปร่างข้อมูลของอุปกรณ์หนึ่งรายการ เพื่อให้ TypeScript ช่วยเช็กชนิดข้อมูล
export type Equipment = {
  id: number;
  name: string;
  type: 'camera' | 'laptop' | 'sensor' | 'projector';
  status: 'available' | 'borrowed' | 'repair';
  pricePerDay: number;
  year: number;
};

// ข้อมูลเริ่มต้น 10 รายการ เก็บแยกจาก controller และ service ตามโจทย์
export const equipments: Equipment[] = [
  { id: 1, name: 'กล้องถ่ายภาพ Canon', type: 'camera', status: 'available', pricePerDay: 300, year: 2565 },
  { id: 2, name: 'กล้องถ่ายภาพ Sony', type: 'camera', status: 'borrowed', pricePerDay: 350, year: 2564 },
  { id: 3, name: 'แล็ปท็อปสำหรับเขียนโปรแกรม', type: 'laptop', status: 'available', pricePerDay: 500, year: 2566 },
  { id: 4, name: 'แล็ปท็อปสำหรับงานกราฟิก', type: 'laptop', status: 'repair', pricePerDay: 700, year: 2563 },
  { id: 5, name: 'เซนเซอร์วัดอุณหภูมิ', type: 'sensor', status: 'available', pricePerDay: 100, year: 2567 },
  { id: 6, name: 'เซนเซอร์วัดความชื้น', type: 'sensor', status: 'borrowed', pricePerDay: 120, year: 2565 },
  { id: 7, name: 'โปรเจกเตอร์ห้องเรียน A', type: 'projector', status: 'available', pricePerDay: 400, year: 2562 },
  { id: 8, name: 'โปรเจกเตอร์ห้องเรียน B', type: 'projector', status: 'repair', pricePerDay: 450, year: 2561 },
  { id: 9, name: 'กล้องถ่ายภาพ Nikon', type: 'camera', status: 'available', pricePerDay: 320, year: 2566 },
  { id: 10, name: 'เซนเซอร์วัดแสง', type: 'sensor', status: 'available', pricePerDay: 80, year: 2568 },
];
