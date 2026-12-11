// DTO สำหรับ PATCH; ทุกช่องเป็น optional เพราะส่งเฉพาะค่าที่ต้องการแก้ได้
export class UpdateEquipmentDto {
  // ชื่อใหม่ของอุปกรณ์ (ถ้าต้องการเปลี่ยน)
  name?: string;
  // ประเภทใหม่ (ถ้าต้องการเปลี่ยน)
  type?: 'camera' | 'laptop' | 'sensor' | 'projector';
  // สถานะใหม่ (ถ้าต้องการเปลี่ยน)
  status?: 'available' | 'borrowed' | 'repair';
  // ค่าเช่าต่อวันใหม่ (ถ้าต้องการเปลี่ยน)
  pricePerDay?: number;
  // ปีใหม่ (ถ้าต้องการเปลี่ยน)
  year?: number;
}
