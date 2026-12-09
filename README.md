# PropertyLink

เว็บแอปพลิเคชันสำหรับค้นหาและลงประกาศอสังหาริมทรัพย์ พร้อมกระบวนการตรวจประกาศและการจัดการสิทธิ์ Buyer, Seller, Admin และ Owner

[ทดลองเว็บไซต์](https://propertylink-tau.vercel.app/)

โครงการนี้เหมาะสำหรับศึกษาการพัฒนา Full-stack Next.js และทดลองระบบบนฐานข้อมูลส่วนตัว เว็บไซต์สาธิตเปิดใช้ OTP จำลองที่แสดงบนหน้าจอ จึงเหมาะกับการทดสอบและนำเสนอ

## ความสามารถของระบบ

- ค้นประกาศด้วยคำค้น ประเภท ช่วงราคา จำนวนห้องนอน และทำเล
- ค้นทำเลไทย–อังกฤษตามข้อมูลชื่อเทียบที่มีอยู่ และไล่จังหวัด อำเภอ ตำบลผ่าน parent_id
- Buyer บันทึกรายการโปรด สอบถาม Seller และเปิดดูเบอร์ตามสิทธิ์
- Seller สร้างประกาศหลายขั้นตอน บันทึก Draft อัปโหลดรูป ส่งตรวจ และติดตามสถานะ
- Admin ตรวจรายละเอียดและรูปภาพ พร้อมอนุมัติ ปฏิเสธ หรือขอแก้ไขพร้อมเหตุผล
- Owner พิจารณาคำขอสมัคร Admin และดู Audit Logs
- ตรวจสิทธิ์ฝั่ง API และใช้ Transaction ควบคุมการตรวจประกาศพร้อมกัน
- UI รองรับมือถือ การเปลี่ยนภาษา และการลดแอนิเมชันตามการตั้งค่าอุปกรณ์

## Architecture

ระบบเป็น Monolithic Web Application โดยหน้าเว็บและ API อยู่ใน Next.js โครงการเดียวกัน แบ่งหน้าที่ภายในเป็น UI, การประมวลผล และการจัดเก็บข้อมูล

```mermaid
flowchart TD
    U["Browser · Buyer / Seller / Admin / Owner"] --> UI["Next.js App Router · React UI"]
    UI --> API["Next.js Route Handlers · /api"]
    API --> AUTH["Session Cookie · Role checks · Business rules"]
    AUTH --> ORM["Prisma ORM · Transactions"]
    ORM --> DB["PostgreSQL · Constraints / Triggers / RLS"]
    API --> STORAGE["Supabase Storage · Signed URLs"]
    UI --> MEDIA["Media API"]
    MEDIA --> STORAGE
```

ผู้ใช้ส่งคำขอจากหน้าเว็บไปยัง API ซึ่งตรวจข้อมูลและสิทธิ์ก่อนอ่านหรือบันทึกข้อมูลผ่าน Prisma บางงานใช้ SQL โดยตรง เช่น Recursive CTE สำหรับทำเล และ SELECT FOR UPDATE สำหรับการตรวจประกาศ ส่วนรูปภาพบน Production จัดเก็บใน bucket ส่วนตัวของ Supabase Storage

Authentication เป็นระบบของแอปเอง ใช้ Session Token ลงลายเซ็น HMAC ผ่าน HttpOnly Cookie อายุ 30 นาที รหัสผ่านใช้ Argon2 และรองรับแฮชเดิม ระบบกำหนดหนึ่งบทบาทต่อบัญชีผ่าน users.role_id และใช้ RLS ในตารางที่เปิดนโยบายไว้

## Tech Stack

| ส่วน | เทคโนโลยี |
| --- | --- |
| Framework | Next.js 15 · App Router |
| UI | React 19 · TypeScript · Tailwind CSS 4 · Lucide React |
| State | React Context และ Hooks |
| Animation | CSS Keyframes / Transitions และ IntersectionObserver |
| Backend | Next.js Route Handlers · Node.js |
| Database | PostgreSQL 16 · Prisma 5 |
| Images | Supabase Storage ผ่าน Supabase JavaScript SDK |
| Deployment | GitHub และ Vercel · Functions region sin1 |
| Validation | TypeScript · ESLint · Workflow scripts |

เวอร์ชันแพ็กเกจที่ติดตั้งจริงถูกกำหนดใน package-lock.json ใช้ npm ci เพื่อติดตั้งตาม lockfile

## เริ่มทดลองบนเครื่อง

### 1. เตรียมเครื่องมือ

ติดตั้ง Git, Node.js 22 และ Docker Desktop สำหรับ PostgreSQL หรือใช้ PostgreSQL 16 ที่ติดตั้งเอง ฐานข้อมูลสำหรับ migration ต้องมีสิทธิ์สร้างตาราง ฟังก์ชัน และ database roles ตาม migration ของโครงการ

```bash
git clone https://github.com/icekung11/Propertylink.git
cd Propertylink
```

### 2. สร้างไฟล์ตั้งค่า

Windows PowerShell

```powershell
Copy-Item .env.example .env
```

macOS / Linux

```bash
cp .env.example .env
```

ตั้งค่ารหัสผ่านฐานส่วนตัวใน POSTGRES_PASSWORD และใส่รหัสเดียวกันใน DATABASE_URL จากนั้นสร้าง AUTH_SECRET ด้วยคำสั่งนี้แล้วนำผลไปใส่ใน .env

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

ตัวอย่างค่าที่ต้องตั้ง

```dotenv
POSTGRES_PASSWORD=YOUR_LOCAL_PASSWORD
DATABASE_URL=postgresql://propertylink_dev:YOUR_LOCAL_PASSWORD@localhost:5432/propertylink_db?schema=public
AUTH_SECRET=YOUR_GENERATED_SECRET
APP_URL=http://localhost:3000
REGISTRATION_OTP_MODE=demo
SEED_PASSWORD=YOUR_PRIVATE_TEST_PASSWORD
```

แทน placeholder ด้วยค่าของตัวเอง รหัสผ่านใน URI ต้อง URL-encode หากมีอักขระพิเศษ ค่า SEED_PASSWORD ต้องยาว 8–128 ตัวอักษรและใช้เฉพาะการทดสอบ ไฟล์ .env ถูกยกเว้นจาก Git

### 3. เปิดฐานข้อมูลและติดตั้ง

```bash
docker compose up -d db
npm ci
npm run db:migrate
npm run seed
npm run dev
```

เปิด http://localhost:3000 บน PowerShell ที่จำกัดการรันสคริปต์ ใช้ npm.cmd แทน npm

ฐาน Docker ใช้ชื่อ propertylink_db ตามเงื่อนไขของ seed หากพอร์ต 5432 ถูกใช้งาน ให้เปลี่ยน POSTGRES_PORT และพอร์ตใน DATABASE_URL ให้ตรงกัน ข้อมูลเก็บใน Docker volume

### 4. ทดลองแต่ละบทบาท

หลัง seed ให้ดูผลสรุปใน terminal และข้อมูลบัญชีตัวอย่างใน src/data/sampleData.ts ใช้ SEED_PASSWORD ที่ตั้งเองเข้าสู่บัญชีตัวอย่าง หากเว้นค่านี้ไว้ บัญชีตัวอย่างจะปิดการเข้าสู่ระบบด้วยรหัสผ่าน

สามารถสมัคร Buyer หรือ Seller ผ่าน UI และใช้ OTP จำลองที่แสดงบนหน้าจอได้ ส่วนผู้สมัคร Admin ต้องผ่านการพิจารณาจาก Owner

| บทบาท | หน้าหลัก | ตัวอย่างการทดลอง |
| --- | --- | --- |
| Buyer | /buyer | รายการโปรด การสอบถาม และดูประกาศ |
| Seller | /seller | สร้าง Draft อัปโหลดรูป และส่งตรวจ |
| Admin | /admin | Checklist ตรวจรูปและเปลี่ยนสถานะประกาศ |
| Owner | /owner | คำขอสมัคร Admin และ Audit Logs |

หน้า Dashboard ตรวจสิทธิ์หลังเข้าสู่ระบบ ให้ใช้บัญชีตามบทบาทที่ต้องการทดสอบ

## รูปภาพและบริการเสริม

การทดลอง local สามารถเว้น SUPABASE_URL และ SUPABASE_SECRET_KEY ไว้ ระบบจะเก็บรูปใน .uploads ค่า UPLOAD_DIRECTORY ใช้เปลี่ยนตำแหน่งจัดเก็บได้

สำหรับ Supabase Storage ให้สร้างโปรเจกต์ของตนเองและ bucket ส่วนตัวชื่อ propertylink-images แล้วตั้ง SUPABASE_URL และ SUPABASE_SECRET_KEY ฝั่งเซิร์ฟเวอร์ให้ครบทั้งคู่ รูปตัวอย่างจาก seed บางรูปอ้างถึงบริการภาพภายนอก จึงต้องมีอินเทอร์เน็ต

| ตัวแปร | การใช้งาน |
| --- | --- |
| DATABASE_URL | ฐานข้อมูลที่เว็บและ Prisma ติดต่อ |
| AUTH_SECRET | ลงลายเซ็น Session Token อย่างน้อย 32 bytes |
| REGISTRATION_OTP_MODE | ตั้ง demo เพื่อใช้ OTP จำลองบน hosted deployment |
| APP_URL | URL ของแอป |
| SUPABASE_URL / SUPABASE_SECRET_KEY | Supabase Storage ของผู้ติดตั้ง |
| PASSWORD_RESET_WEBHOOK_URL / PASSWORD_RESET_WEBHOOK_TOKEN | ตัวเชื่อมส่งข้อความกู้รหัสผ่าน |
| LISTING_TRANSLATION_URL / LISTING_TRANSLATION_TOKEN | ตัวเชื่อมบริการแปลเนื้อหาประกาศ |

คำแปลเนื้อหาประกาศเก็บใน content_translations และตรวจ hash ของข้อความต้นฉบับ เมื่อไม่มีคำแปลที่ตรงกัน UI จะแสดงต้นฉบับ บริการแปลภายนอกต้องรองรับ POST JSON ที่มี sourceLanguage, targetLanguage, title และ description และตอบ title กับ description กลับมา

## โครงสร้างโครงการ

```text
src/app/              หน้าเว็บและ API
src/app/api/          Authentication, listings, inquiries และงานแต่ละบทบาท
src/components/       UI ที่ใช้ร่วมกัน
src/context/          State บัญชีผู้ใช้ ภาษา และการแสดงผล
src/lib/              Authentication, database, storage และ business logic
src/types/            TypeScript types
src/data/             ข้อมูลตัวอย่างสำหรับ seed
prisma/schema.prisma  โมเดลฐานข้อมูล
prisma/migrations/    Migration ที่ใช้งานตามลำดับ
prisma/manual/        SQL สำหรับอ้างอิงงานเฉพาะ
prisma/migration-archive/  ประวัติ migration เก่า
scripts/              Seed และการตรวจสอบ
public/               Static assets
```

ฐานข้อมูลมี 21 ตารางของแอป และตารางประวัติ _prisma_migrations ให้ใช้ npm run db:migrate กับฐานใหม่เพื่อรัน baseline และ migration ต่อเนื่องตามลำดับ ไฟล์ใน migration-archive เป็นประวัติที่เก็บไว้เพื่ออ้างอิง

## คำสั่งตรวจสอบ

```bash
npm run typecheck
npm run lint
npm run build
```

ชุดทดสอบที่มีในโครงการ

```bash
npm run test:api
npm run test:workflows
npm run test:rls
npm run test:migrations
npm run test:browser
```

ชุดทดสอบบางรายการสร้างหรือแก้ข้อมูล จึงต้องใช้ฐานทดสอบส่วนตัวและ development server ที่เชื่อมฐานเดียวกัน RLS และ migration tests ต้องมีสิทธิ์สร้าง role หรือฐานชั่วคราว Browser scripts เดิมออกแบบสำหรับ Edge บน Windows และรองรับ TEST_BROWSER_PATH สำหรับเลือกเบราว์เซอร์ การมีสคริปต์ในโครงการไม่ได้ยืนยันว่าทุก workflow ผ่านกับทุกสภาพแวดล้อม

## Deploy ด้วยโปรเจกต์ของตนเอง

1. สร้าง PostgreSQL และรัน migration ผ่าน connection ที่มีสิทธิ์เพียงพอ
2. ตั้ง runtime database role ให้มีสิทธิ์ตาม SQL ของโครงการ และตรวจ RLS ด้วยบัญชี runtime
3. สร้าง Supabase Storage และกำหนด bucket ตามหัวข้อรูปภาพ
4. Import repository เข้า Vercel แล้วตั้ง environment variables จาก .env.example ด้วยค่าของตนเอง
5. ใช้ Transaction pooler สำหรับ runtime ตามข้อกำหนดของผู้ให้บริการ และใช้การเชื่อมต่อ migration แยกสำหรับงาน DDL
6. ตั้ง AUTH_SECRET, APP_URL และบริการเสริมที่ต้องการ จากนั้น build และทดสอบด้วยบัญชีทุกบทบาท

## ขอบเขตและข้อจำกัด

- OTP ในเว็บไซต์สาธิตเป็นรหัสจำลอง การส่ง SMS จริงต้องเชื่อมผู้ให้บริการเพิ่มเติม
- การกู้รหัสผ่านบน Production ต้องตั้งค่าบริการส่งข้อความ
- คำแปลชื่อทำเลอาศัยข้อมูลคู่ชื่อที่มีอยู่ การนำเข้า GeoThai ยังอยู่ในแนวทางพัฒนา
- บริการแปลเนื้อหาประกาศอัตโนมัติต้องตั้ง endpoint เพิ่ม
- การตรวจภาษา Settings และการใช้งานครบทุกบทบาทยังมีส่วนที่ต้องทดสอบเพิ่ม
- การทดลองบนเว็บไซต์สาธิตอาจเปลี่ยนข้อมูลร่วม จึงควรติดตั้ง local สำหรับการทดสอบที่สร้างหรือแก้ข้อมูล

## การนำไปศึกษาและร่วมพัฒนา

สร้าง branch สำหรับการแก้ไขและส่ง Pull Request พร้อมอธิบายผลกระทบและผลตรวจสอบ เก็บรหัสผ่าน คีย์บริการ ไฟล์อัปโหลด และข้อมูลส่วนบุคคลไว้ในสภาพแวดล้อมส่วนตัว

ปัจจุบัน repository ยังไม่มีไฟล์ LICENSE ผู้ที่จะนำไปแจกจ่ายหรือใช้งานต่อควรติดต่อเจ้าของโครงการเพื่อขอเงื่อนไขการอนุญาต
