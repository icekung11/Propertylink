# PropertyLink

เว็บค้นหาและลงประกาศอสังหาริมทรัพย์ รองรับ Buyer, Seller, Admin และ Owner ใช้ Next.js 15, React 19, TypeScript, Tailwind CSS และ Prisma/PostgreSQL

**อัปเดต 10 พฤศจิกายน 2026** · [เปิดเว็บ PropertyLink](https://propertylink-tau.vercel.app) · [สถานะโปรเจกต์](PROJECT_STATUS.md) · [API](API_INVENTORY.md) · [รายงานทดสอบ](API_TEST_REPORT.md)

เว็บ Production รันบน Vercel จาก GitHub `main` และใช้ Supabase PostgreSQL กับ Storage ส่วนตัว การสมัครเปิดใช้ OTP จำลองที่แสดงบนหน้าจอ งานภาษาและ Settings ผ่านการตรวจบางส่วน

## สิ่งที่ต้องติดตั้ง

- Node.js 22 และ npm
- PostgreSQL 16 หรือ Docker Compose สำหรับฐานข้อมูลพัฒนา
- Git

## รันบนเครื่องโดยเชื่อม Supabase ของทีม

หลังรับคำเชิญเข้า private repository ให้ clone โครงการและติดตั้ง Node.js 22 กับ Git จากนั้นคัดลอกไฟล์ตัวอย่าง

```powershell
Copy-Item .env.example .env
```

- `.env.example` ตั้ง host, port, database และบัญชี `propertylink_app` ของ Supabase ทีมไว้แล้ว เจ้าของโครงการส่ง `DATABASE_URL` ฉบับเต็มและ `SUPABASE_SECRET_KEY` ให้เพื่อนผ่านช่องทางส่วนตัว แล้วนำไปใส่ `.env`
- สร้าง `AUTH_SECRET` ของเครื่องตัวเองด้วย `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"` แล้วนำผลไปใส่ `.env`
- ใช้ `APP_URL=http://localhost:3000` และ `SUPABASE_URL` ตามไฟล์ตัวอย่าง เพื่อเปิดเว็บ local ที่อ่านฐานและรูปจาก Supabase ร่วมกัน

```powershell
npm.cmd ci
npm.cmd run dev
```

เปิด `http://localhost:3000` แล้วสมัครหรือใช้บัญชีที่ได้รับจากเจ้าของโครงการ ฐานร่วมมี migration และข้อมูลอยู่แล้ว เจ้าของโครงการดูแลการรัน migration และ seed ส่วนชุดทดสอบที่สร้างหรือแก้ fixtures ให้ใช้ฐานทดสอบ local แยก

การเพิ่ม แก้ไข หรือลบข้อมูลผ่านเว็บ local ที่ใช้ค่าชุดนี้จะบันทึกลง Supabase เดียวกับเว็บที่เผยแพร่และสมาชิกทีมคนอื่น

## ติดตั้งด้วยฐานข้อมูล local

```bash
git clone https://github.com/icekung11/Propertylink.git
cd Propertylink
```

สร้าง `.env` ส่วนตัวจากตัวอย่าง:

```powershell
# Windows PowerShell
Copy-Item .env.example .env
```

```bash
# macOS/Linux
cp .env.example .env
```

ตั้งค่า `DATABASE_URL` สำหรับฐานข้อมูลส่วนตัวชื่อ `propertylink_db` และ `AUTH_SECRET` ส่วนตัวอย่างน้อย 32 bytes สร้าง secret แล้วคัดลอกผลลัพธ์ใส่ `.env` ด้วย:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

เก็บ `.env` ไว้ในเครื่อง และใช้ฐานข้อมูลพัฒนาของตัวเองตามค่าใน `.env.example`

### ฐานข้อมูลผ่าน Docker (ทางเลือก)

ใส่รหัสผ่านส่วนตัวใน `POSTGRES_PASSWORD` ของ `.env` และตั้ง connection string ให้ตรงกัน:

```dotenv
DATABASE_URL=postgresql://propertylink_dev:YOUR_LOCAL_PASSWORD@localhost:5432/propertylink_db?schema=public
```

`YOUR_LOCAL_PASSWORD` เป็น placeholder ต้องแทนด้วยรหัสที่ตั้งไว้ หากมีอักขระพิเศษให้ URL-encode ส่วนรหัสผ่าน

```bash
docker compose up -d db
```

ถ้า port 5432 ถูกใช้งาน ให้เปลี่ยน `POSTGRES_PORT` และ port ใน `DATABASE_URL` ให้ตรงกัน หรือใช้ PostgreSQL ที่ติดตั้งเองแล้วข้าม Docker ได้ ข้อมูล Docker เก็บใน volume จึงไม่ควรลบ volume หากยังต้องการข้อมูล

### ติดตั้ง dependency และเปิดเว็บ

```bash
npm ci
npm run db:migrate
npm run seed
npm run dev
```

เปิด **http://localhost:3000**

`npm ci` สร้าง Prisma Client อัตโนมัติ บน PowerShell ที่ติด execution policy ใช้ `npm.cmd` แทน `npm` ทุกคำสั่ง

บัญชี demo จาก seed ปิด password login เป็นค่าเริ่มต้น หากต้องการเปิดให้ตั้ง `SEED_PASSWORD` เป็นรหัสผ่านทดสอบส่วนตัวใน `.env` แล้ว seed ใหม่ หรือสมัครบัญชีในโหมดพัฒนาและใช้ OTP ที่หน้าจอแสดง โหมดพัฒนาไม่ได้ส่ง SMS จริง

### เข้าฐาน Supabase สำหรับทีม

เปิด [โปรเจกต์ Supabase](https://supabase.com/dashboard/project/ohakdkprmiourdztyrhc) หลังผู้ดูแลเชิญบัญชีของคุณเข้าโครงการด้วยสิทธิ์ตามงาน หากใช้ DBeaver ให้ขอ PostgreSQL login แยกจากผู้ดูแลและรับรหัสผ่านผ่านช่องทางส่วนตัว [คู่มือสิทธิ์ทีม Supabase](https://supabase.com/docs/guides/platform/access-control)

| ช่องใน DBeaver | ค่า |
| --- | --- |
| Host | `aws-0-ap-southeast-1.pooler.supabase.com` |
| Port | `5432` สำหรับ Session pooler |
| Database | `postgres` |
| Username | `<TEAM_DB_ROLE>.ohakdkprmiourdztyrhc` |
| Password | รหัสของ PostgreSQL login ที่ผู้ดูแลออกให้ |
| SSL mode | `require` |

ใช้ `<TEAM_DB_ROLE>` แทนด้วยชื่อ role ที่ได้รับจริง ค่าในตารางใช้เตรียม connection ได้ทันทีเมื่อได้รับสิทธิ์ รหัสผ่านและ URI ที่มีรหัสอยู่ให้เก็บนอก GitHub และเก็บบัญชีของทีมแยกจากบัญชีของแอป

## Deploy บน Vercel

- โปรเจกต์ `kitti6/propertylink` เชื่อมกับ GitHub `main` และตั้ง Vercel Functions ที่สิงคโปร์
- `DATABASE_URL` ใช้บัญชี `propertylink_app` ผ่าน Supabase Transaction pooler พอร์ต `6543` โดยใช้ `sslmode=require`, `schema=public` และ `pgbouncer=true` บัญชีนี้อยู่ภายใต้ RLS ของ 5 ตารางที่เปิดไว้
- ใช้การเชื่อมต่อผู้ดูแลแยกผ่าน Session pooler หรือ Direct connection สำหรับ `prisma migrate deploy` เก็บค่านั้นเป็น `SUPABASE_MIGRATION_DATABASE_URL` ในเครื่องผู้ดูแล แล้วส่งเป็น `DATABASE_URL` เฉพาะ process ที่รัน migration ฐานใหม่ต้องให้ผู้รัน migration มีสิทธิ์สร้าง role
- เมื่ออัปเกรดฐานเดิมที่ยังมี `user_roles` ให้รันถึง `20261110000000_expand_user_role` ก่อนนำเว็บเวอร์ชันที่อ่าน `users.role_id` ขึ้นใช้งาน จากนั้นรอให้เว็บเวอร์ชันใหม่รับคำขอบน Production แล้วจึงรัน `20261110001000_remove_user_roles` ฐานใหม่รันทั้งสองรายการต่อกันได้
- `AUTH_SECRET` และ `SUPABASE_SECRET_KEY` ตั้งฝั่งเซิร์ฟเวอร์ใน Vercel คู่กับ `SUPABASE_URL` รูปอยู่ใน bucket ส่วนตัว `propertylink-images` และลิงก์ `/api/media/:key` ตรวจสิทธิ์ก่อนออก signed URL
- Production ตั้ง `REGISTRATION_OTP_MODE=demo` ให้ Buyer, Seller และผู้สมัคร Admin ใช้รหัสที่แสดงบนหน้าจอ การสมัคร Admin ยังต้องผ่าน Owner และ OTP จำลองไม่ได้ยืนยันการครอบครองเบอร์จริง

## คำสั่งที่ใช้บ่อย

| คำสั่ง | การใช้งาน |
| --- | --- |
| `npm run dev` | เปิด development server |
| `npm run build` | สร้าง production build |
| `npm run start` | เปิด production build |
| `npm run typecheck` | ตรวจ TypeScript |
| `npm run lint` | ตรวจ ESLint |
| `npm run db:generate` | สร้าง Prisma Client หลังแก้ schema |
| `npm run db:migrate` | ใช้ migration ที่ยังไม่ได้ apply |
| `npm run db:studio` | เปิด Prisma Studio สำหรับฐานข้อมูลส่วนตัว |
| `npm run seed` | เพิ่ม/อัปเดตข้อมูล demo แบบรันซ้ำได้ |

Windows: หาก generate แจ้งว่า engine DLL ถูกใช้งาน ให้หยุด dev server ของโปรเจกต์นี้ก่อน แล้ว generate ใหม่

## ทดสอบ

```bash
npm run test:api
npm run test:workflows
npm run test:rls
npm run test:migrations
npm run test:browser
```

- API/workflow/browser tests ต้องมี server รันอยู่ ค่าเริ่มต้น `http://localhost:3000` หรือกำหนด `AUDIT_BASE_URL`
- Workflows/reset tests ใช้ development mode
- RLS/migration tests ต้องสร้าง role/ฐานข้อมูลชั่วคราวได้ ให้ใช้ฐานข้อมูลทดสอบส่วนตัว ห้ามใช้ production
- Browser tests ใช้ Edge บน Windows หรือกำหนด `TEST_BROWSER_PATH` สำหรับ Chrome/Chromium
- GitHub Actions ตรวจ install, TypeScript, lint และ build โดยไม่ใช้ฐานข้อมูลจริงหรือ secret ของผู้พัฒนา
- ดูผลและขอบเขตการยืนยันล่าสุดใน [API_TEST_REPORT.md](API_TEST_REPORT.md) ชุดเขียนข้อมูลทั้งหมดให้รันบนฐานทดสอบ

## โครงสร้างหลัก

```text
src/app/                  หน้าเว็บและ API routes
src/components/           UI ที่ใช้ร่วมกัน
src/context/              สถานะแอป ภาษา และค่าการแสดงผล
src/lib/                  Prisma, auth, translations และ utilities
src/data/sampleData.ts    ข้อมูล demo สำหรับ seed
prisma/schema.prisma      โมเดลฐานข้อมูล
prisma/migrations/        Migration ที่ใช้งาน
scripts/                  Seed และชุดทดสอบ
public/                   Static assets
```

## ข้อจำกัดก่อนเปิดใช้จริง

### การแปลชื่อและรายละเอียดประกาศ

ระบบแสดงคำแปลที่บันทึกไว้ใน `listings.content_translations` ตามภาษาหลักจาก Home Toggle หรือ Settings และเก็บชื่อกับรายละเอียดต้นฉบับไว้ คำแปลของประกาศเดิมถูกย้ายไปพร้อมฐาน Supabase

คำแปลผูกกับ hash ของชื่อและรายละเอียดต้นฉบับ หากแก้ข้อความ ระบบจะไม่ใช้คำแปลเก่า ประกาศใหม่หรือข้อความที่แก้ใหม่ต้องเพิ่มคำแปลให้ หรือเลือกเชื่อมบริการแปลอัตโนมัติภายหลัง หากไม่มีคำแปลที่ตรงกัน หน้าจอจะแสดงต้นฉบับ

การค้นหาครอบคลุมต้นฉบับและคำแปล TH/EN ที่ยังตรงกับ source hash รวมทั้งชื่อทำเลไทย/อังกฤษที่ระบบมีคำแปลอ้างอิง ตรวจด้วย `node scripts/verify-thai-listing-search.cjs` และ `node scripts/verify-thai-search-browser.cjs` บนฐานทดสอบ local

บริการแปลภายนอกเป็นตัวเลือกเสริมสำหรับรายการที่ยังไม่มีคำแปล โดยรองรับ HTTP contract นี้:

- ตั้ง `LISTING_TRANSLATION_URL` เป็น HTTPS endpoint และ `LISTING_TRANSLATION_TOKEN` ใน `.env` ฝั่ง server; HTTP อนุญาตเฉพาะ localhost ใน development
- ส่ง `POST` พร้อม `Authorization: Bearer <token>` และ JSON `{ "sourceLanguage": "auto", "targetLanguage": "th", "title": "...", "description": "..." }` (`targetLanguage` เป็น `th` หรือ `en`)
- บริการต้องตอบ JSON `{ "title": "ชื่อฉบับแปล", "description": "รายละเอียดฉบับแปล" }` โดยรักษาข้อมูล ตัวเลข ชื่อเฉพาะ และไม่เพิ่มข้อเท็จจริง
- URL นี้เป็น contract ของตัวเชื่อม ไม่ใช่ URL ของ Google/DeepL ที่ใส่แทนกันได้โดยตรง; ต้องทำ adapter ตามบริการที่เลือก
- แปลได้เฉพาะประกาศ `APPROVED` ที่อ่านจากฐานข้อมูล ไม่รับข้อความอิสระจาก client; cache แยกตามเนื้อหาและภาษาอายุ 1 ชั่วโมง และรวมคำขอที่กำลังแปลข้อความเดียวกัน
- มีขีดจำกัดคำขอต่อ process; ระบบหลาย instance ต้องตั้ง rate limit ร่วมกันที่ gateway เมื่อเปิดใช้งานจริง
- รายงานทดสอบแยกผลคำแปลที่บันทึกไว้กับการทดสอบตัวเชื่อมโดยใช้บริการจำลอง

### ข้อจำกัดอื่น

- หน้า Admin Reports แสดงสถานะประกาศและผลงานตรวจของบัญชีที่ล็อกอินย้อนหลัง 7/30/90 วันจาก `moderation_actions` โดยนับวันตามเวลาไทยและแบ่งหน้าประวัติ
- หน้า Owner ใช้จำนวนสิทธิ์ตรวจประกาศจริงและวันแต่งตั้งจริง พร้อม Audit Log แบ่งหน้า; สิทธิ์ยังตั้งรวมตามบทบาท Admin ไม่ใช่แยกรายคน
- ยอดเข้าชมเริ่มเก็บเมื่อใช้ migration ของ view tracking และเปิดหน้ารายละเอียดประกาศ การเรียก GET API ไม่เพิ่มยอด; signed cookie ป้องกันนับซ้ำในเบราว์เซอร์เดิม 30 นาที โดยไม่มีการสร้างยอดย้อนหลัง
- คำขอ Admin ที่ผ่าน OTP จะแจ้ง Owner ผ่านกระดิ่งของระบบ

- ยังไม่เชื่อม SMS, อีเมลแจ้งเตือน, browser push และ 2FA
- อีเมลกู้รหัสผ่านต้องตั้ง webhook ตาม [PROJECT_STATUS.md](PROJECT_STATUS.md)
- รูปเดิมอยู่ใน Supabase Storage แล้ว การอัปโหลดรูปใหม่กับบัญชีจริงบน Production ยังต้องยืนยัน
- ยังต้องตรวจภาษา/Settings และ browser workflows ทุกบทบาท
- ยังคงมี lint warnings และช่องโหว่ระดับปานกลางในเครื่องมือพัฒนาตามรายงานล่าสุด

## ร่วมพัฒนา

อ่าน [CONTRIBUTING.md](CONTRIBUTING.md) แล้วแยก branch ตามงานและเปิด Pull Request กลับเข้า `main`
