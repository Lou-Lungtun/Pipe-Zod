// DTO คือรูปแบบข้อมูลที่ client ต้องส่งมาเมื่อต้องการสร้างอุปกรณ์
export class CreateEquipmentDto {
  // ชื่ออุปกรณ์ ยาว 1 ถึง 120 ตัวอักษร
  name: string;
  // ประเภทอุปกรณ์ เช่น camera หรือ laptop
  type: 'camera' | 'laptop' | 'sensor' | 'projector';
  // สถานะอุปกรณ์ เช่น available หรือ borrowed
  status: 'available' | 'borrowed' | 'repair';
  // ค่าเช่าต่อวัน เป็นจำนวนเต็มตั้งแต่ 0 ถึง 5000
  pricePerDay: number;
  // ปี พ.ศ. ตั้งแต่ 2550 ถึง 2569
  year: number;
}
