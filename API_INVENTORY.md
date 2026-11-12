# PropertyLink API

อัปเดต 10 พฤศจิกายน 2026 จาก `src/app/api` มี **44 route files และ 59 HTTP handlers** ที่ประกาศในโค้ด ตัวเลขนี้รวม 2 route ที่ตั้งใจคืน `410` รายการนี้เป็นสัญญาจากซอร์ส ผลทดสอบจริงอยู่ใน [รายงานทดสอบ](API_TEST_REPORT.md)

Base URL บน Production คือ [PropertyLink](https://propertylink-tau.vercel.app) ส่วน local ใช้ `http://localhost:3000` ตามค่าเริ่มต้น

## เซสชันและสิทธิ์

- API ที่ต้องล็อกอินรับคุกกี้ `propertylink_session` หรือ `Authorization: Bearer <session_token>` เซิร์ฟเวอร์ตรวจสถานะบัญชีและบทบาทจากฐานข้อมูล
- `401` ใช้กับคำขอที่ไม่มีเซสชันหรือเซสชันหมดอายุ `403` ใช้เมื่อบทบาทหรือสิทธิ์ไม่ตรง และบาง route ตอบ `404` เพื่อปกปิดรายการที่ผู้เรียกไม่มีสิทธิ์เข้าถึง
- ส่ง JSON พร้อม `Content-Type: application/json` ยกเว้นขั้นตอนอัปโหลดรูปที่รองรับ multipart หรือ signed upload ตามการตั้งค่า Storage
- เส้นทางที่รับ `limit` และ `offset` จำกัดจำนวนต่อหน้า ตรวจค่าเริ่มต้นจากแต่ละ handler ตัวอย่างคำขอรายการประกาศคือ `/api/listings?limit=9&offset=0&sort=newest`
- แอปบน Vercel ใช้ `propertylink_app` ซึ่งถูกบังคับใช้ RLS บน `admin_applications`, `audit_logs`, `inquiries`, `user_consents` และ `user_settings`

## ประกาศและข้อมูลสาธารณะ

| Method | Path | สิทธิ์และพฤติกรรม |
| --- | --- | --- |
| GET, POST | `/api/listings` | GET สาธารณะสำหรับประกาศที่อนุมัติแล้ว พร้อมค้นหา กรอง เรียง และแบ่งหน้า ส่วน POST ให้ Seller สร้างฉบับร่าง |
| GET | `/api/listings/[id]` | สาธารณะสำหรับประกาศที่อนุมัติแล้ว ข้อมูลสาธารณะไม่รวมเบอร์โทร |
| GET, POST, PATCH, DELETE | `/api/listings/[id]/images` | GET อ่านรายการรูปของประกาศสาธารณะ ส่วนเขียนใช้ Seller เจ้าของฉบับร่างหรือรายการที่ต้องแก้ |
| PUT | `/api/listings/[id]/submit` | Seller เจ้าของประกาศส่งตรวจเมื่อข้อมูลและจำนวนรูปผ่านเงื่อนไข |
| POST | `/api/listings/[id]/reveal-phone` | Buyer เท่านั้น บันทึกการเปิดดูเบอร์ของประกาศที่เผยแพร่ |
| GET | `/api/listings/[id]/translation` | สาธารณะสำหรับประกาศที่อนุมัติ รับ `language=th` หรือ `en` คืนข้อความต้นฉบับพร้อม `source: original` เมื่อบริการแปลไม่พร้อม |
| POST | `/api/listings/[id]/view` | นับการเข้าชมประกาศสาธารณะ คุกกี้ช่วยป้องกันการนับซ้ำจากเบราว์เซอร์เดิม 30 นาที |
| GET | `/api/categories` | สาธารณะ อ่านหมวดหมู่ที่เปิดใช้ |
| GET | `/api/locations` | สาธารณะ อ่านรายการทำเล |
| GET | `/api/media/[key]` | รูปของประกาศที่อนุมัติแล้วเปิดสาธารณะ รูปส่วนตัวเปิดได้เฉพาะ Seller เจ้าของประกาศ, Admin หรือ Owner เมื่อผ่านสิทธิ์จะออก signed URL สำหรับ Storage |
| GET | `/api/exchange-rates` | ยกเลิกการแปลงสกุลเงิน คืน `410` ราคาใช้ THB |

การอัปโหลดบน Vercel เริ่มจากส่ง `uploadCount` ไปที่ route รูปเพื่อรับ signed upload URLs จากนั้นอัปโหลดไฟล์ไป Storage แล้วส่ง `pendingKeys` กลับมาให้ API ตรวจไฟล์และบันทึกรายการรูป URL เดิมใช้รูปแบบ `/api/media/[key]`

## สมัครสมาชิกและบัญชี

| Method | Path | สิทธิ์และพฤติกรรม |
| --- | --- | --- |
| POST | `/api/auth/register` | สาธารณะ รับ Buyer, Seller และคำขอ Admin โหมด `REGISTRATION_OTP_MODE=demo` บน Production คืน `devOtp` สำหรับใช้บนหน้าจอ |
| POST | `/api/auth/verify-otp` | สาธารณะ รับรหัส 6 หลักกับ `userId` หรือเบอร์ Buyer/Seller ยืนยันบัญชี ส่วน Admin เข้าคิวรอ Owner |
| POST | `/api/auth/login` | สาธารณะ สร้างเซสชันเมื่อรหัสผ่านถูกต้องและบัญชี active |
| POST | `/api/auth/logout` | ยกเลิกเซสชันของผู้ใช้ที่ล็อกอินและล้างคุกกี้ |
| POST | `/api/auth/forgot-password` | สาธารณะ บน Production ต้องมี webhook ส่งอีเมลและ `APP_URL` เมื่อขาดการตั้งค่าจะตอบ `503` |
| POST | `/api/auth/reset-password` | สาธารณะ ใช้ reset token ที่ยังใช้ได้เพื่อเปลี่ยนรหัสและยกเลิกเซสชันเดิม |
| GET, PUT, DELETE | `/api/users/me` | อ่านหรือแก้โปรไฟล์ตัวเอง และปิดบัญชีแบบ soft delete โหมด `GET ?session=optional` คืน `user: null` เมื่อไม่มีเซสชันที่ใช้ได้ |
| PUT | `/api/users/me/password` | เปลี่ยนรหัสผ่านตัวเองโดยตรวจรหัสเดิม |
| GET, PUT | `/api/users/me/settings` | อ่านหรือบันทึกภาษา สกุลเงิน THB และตัวเลือกเครื่องหมายแจ้งเตือนของตัวเอง |

## Buyer, Seller และการแจ้งเตือน

| Method | Path | สิทธิ์และพฤติกรรม |
| --- | --- | --- |
| GET | `/api/buyer/favorites` | Buyer อ่านรายการบันทึกของตัวเอง |
| POST | `/api/favorites` | Buyer บันทึกประกาศ |
| DELETE | `/api/favorites/[listing_id]` | Buyer ลบรายการบันทึกของตัวเอง |
| GET, POST | `/api/inquiries` | Buyer/Seller อ่านข้อความสอบถามที่เกี่ยวข้อง และ Buyer สร้างคำสอบถาม |
| PUT | `/api/inquiries/[id]` | Buyer/Seller เปลี่ยนสถานะคำสอบถามตามสิทธิ์ของแต่ละฝ่าย |
| GET, POST | `/api/inquiries/[id]/messages` | Buyer/Seller อ่านและตอบข้อความในคำสอบถามที่ตนมีส่วนร่วม |
| GET, POST | `/api/seller/listings` | Seller อ่านประกาศของตัวเองหรือสร้างฉบับร่าง |
| GET, PUT, DELETE | `/api/seller/listings/[id]` | Seller เจ้าของประกาศ อ่าน แก้ หรือลบตามสถานะที่อนุญาต |
| PUT | `/api/seller/listings/[id]/status` | Seller เปลี่ยนประกาศที่อนุมัติแล้วเป็น `SOLD` หรือ `CLOSED` |
| GET | `/api/notifications` | ผู้ใช้ที่ล็อกอินอ่านการแจ้งเตือนของตัวเอง |
| PUT | `/api/notifications/[id]/read` | ทำเครื่องหมายอ่านแล้วทีละรายการของตัวเอง |
| PUT | `/api/notifications/read-all` | ทำเครื่องหมายอ่านแล้วทุกการแจ้งเตือนของตัวเอง |

## Admin และ Owner

| Method | Path | สิทธิ์และพฤติกรรม |
| --- | --- | --- |
| GET | `/api/admin/listings/pending` | Admin/Owner อ่านคิวตรวจประกาศ |
| PUT | `/api/admin/listings/[id]/moderate` | Admin/Owner ตัดสินประกาศตามสิทธิ์และกฎการตรวจ |
| GET | `/api/admin/permissions` | Admin/Owner อ่านสิทธิ์ตรวจประกาศ |
| GET | `/api/admin/reports` | Admin/Owner อ่านรายงานของบัญชีที่ล็อกอิน รับช่วง `days=7`, `30` หรือ `90` |
| GET | `/api/owner/dashboard` | Owner อ่านตัวเลขภาพรวม |
| GET, POST | `/api/owner/admin-applications` | Owner อ่านคำขอและอนุมัติหรือปฏิเสธคำขอที่ผ่าน OTP |
| GET, POST | `/api/owner/admins` | Owner ดูรายชื่อ Admin หรือแต่งตั้งจากบัญชีเดิม |
| GET, PUT | `/api/owner/permissions` | Owner ดูหรือแก้สิทธิ์รวมของบทบาท Admin |
| GET | `/api/owner/audit-logs` | Owner อ่านบันทึกกิจกรรมและประวัติการตรวจประกาศรวมกันตามเวลาแบบแบ่งหน้า |
| GET | `/api/owner/users` | Owner ค้นหาบัญชีที่เข้าเกณฑ์สำหรับแต่งตั้ง Admin |
| GET | `/api/seed` | อ่านหมวดหมู่ผ่าน URL เดิม การ seed ทำผ่านคำสั่งบนฐานพัฒนา |
| GET | `/api/seed-mock` | ปิด API seed ข้อมูลจำลอง คืน `410` |
