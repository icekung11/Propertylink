import type { Language } from './preferences';

// Source phrases are stable message keys. Never translate stored listing data,
// account identities, API values, URLs or role/status codes.
const phrases = `Close account	ปิดบัญชี
Closing account…	กำลังปิดบัญชี…
Account closed.	ปิดบัญชีแล้ว
Unable to close account.	ปิดบัญชีไม่สำเร็จ กรุณาลองอีกครั้ง
Closing your account prevents sign-in and ends all existing sessions.	เมื่อปิดบัญชีแล้ว คุณจะเข้าสู่ระบบไม่ได้และระบบจะยุติเซสชันทุกเครื่อง
Close your account and sign out on all devices?	ยืนยันการปิดบัญชีและออกจากระบบทุกเครื่องหรือไม่
Close your account and withdraw your published and pending listings?	ยืนยันการปิดบัญชี ออกจากระบบทุกเครื่อง และถอนประกาศที่เผยแพร่หรือรอตรวจสอบหรือไม่
Unable to update profile	อัปเดตโปรไฟล์ไม่สำเร็จ
Unable to submit listing	ส่งประกาศไม่สำเร็จ
Unable to update listing	อัปเดตประกาศไม่สำเร็จ
Unable to save listing.	บันทึกประกาศไม่สำเร็จ
Unable to load permissions.	โหลดข้อมูลสิทธิ์ไม่สำเร็จ
Unable to load moderation queue	โหลดคิวตรวจสอบประกาศไม่สำเร็จ
Moderation failed	ดำเนินการกับประกาศไม่สำเร็จ
Moderation failed.	ดำเนินการกับประกาศไม่สำเร็จ
Unable to send inquiry.	ส่งข้อความสอบถามไม่สำเร็จ
Unable to update inquiry status.	อัปเดตสถานะข้อความสอบถามไม่สำเร็จ
Unable to send reply.	ส่งข้อความตอบกลับไม่สำเร็จ
Unable to change password.	เปลี่ยนรหัสผ่านไม่สำเร็จ
Pending listing not found.	ไม่พบประกาศที่รอตรวจสอบ
Self-approval is forbidden.	คุณไม่สามารถอนุมัติประกาศของตนเองได้
This listing has been updated. Refresh before taking another action.	ประกาศนี้ถูกอัปเดตแล้ว กรุณารีเฟรชก่อนดำเนินการต่อ
Search address on map	ค้นหาที่อยู่บนแผนที่
Refresh messages	โหลดข้อความใหม่
Loading messages…	กำลังโหลดข้อความ…
Unable to load messages.	โหลดข้อความไม่สำเร็จ
Your message	ข้อความของคุณ
Send message	ส่งข้อความ
Sending…	กำลังส่ง…
Unable to load account data.	โหลดข้อมูลบัญชีไม่สำเร็จ
Home	หน้าแรก
Revision requested	ขอให้แก้ไขประกาศ
Listing photos	รูปภาพประกาศ
View photo {number}	ดูรูปที่ {number}
Moderation reports	รายงานการตรวจประกาศ
Live listing statuses and your moderation activity.	ภาพรวมสถานะประกาศปัจจุบันและผลงานการตรวจประกาศของคุณ
Report period	ช่วงเวลารายงาน
Last {days} days	{days} วันที่ผ่านมา
Refresh reports	โหลดรายงานใหม่
Unable to load moderation reports. Please try again.	โหลดรายงานการตรวจประกาศไม่สำเร็จ กรุณาลองใหม่
Loading reports...	กำลังโหลดรายงาน...
Current listing statuses	สถานะประกาศปัจจุบัน
Current totals across all listings; independent of the selected period.	จำนวนประกาศทั้งหมดในสถานะปัจจุบัน ไม่ขึ้นกับช่วงเวลาที่เลือก
My moderation activity	ผลงานการตรวจประกาศของฉัน
Actions in the selected period	การดำเนินการในช่วงเวลาที่เลือก
Daily moderation activity	การตรวจประกาศรายวัน
Calendar days in Thailand (UTC+7).	นับตามวันปฏิทินในประเทศไทย (UTC+7)
No moderation activity in this period.	ยังไม่มีการตรวจประกาศในช่วงเวลานี้
View daily totals	ดูจำนวนการตรวจรายวัน
My recent moderation actions	ประวัติการตรวจประกาศของฉัน
Your recorded decisions and reasons. Only your activity is shown.	แสดงการดำเนินการและเหตุผลที่คุณบันทึก เฉพาะรายการของคุณ
Page {page} of {pages} · {total} actions	หน้า {page} จาก {pages} · {total} รายการ
Approved by admin	อนุมัติโดยผู้ดูแลระบบ
You do not have access to the Admin workspace.	บัญชีของคุณไม่มีสิทธิ์เข้าถึงหน้าผู้ดูแลระบบ
Sign in with an Admin account to continue.	กรุณาเข้าสู่ระบบด้วยบัญชี Admin เพื่อใช้งาน
Refresh review queue	โหลดคิวตรวจประกาศใหม่
{count} listings awaiting review	{count} ประกาศรอการตรวจสอบ
{count} published listings	{count} ประกาศที่เผยแพร่
At least 3 photos	รูปภาพอย่างน้อย 3 รูป
New Admin application	มีคำขอสมัคร Admin ใหม่
Unable to load notifications.	โหลดการแจ้งเตือนไม่สำเร็จ
Refresh notifications	โหลดการแจ้งเตือนใหม่
Properties	อสังหาริมทรัพย์
Property	อสังหาริมทรัพย์
About Us	เกี่ยวกับเรา
Contact	ติดต่อเรา
Careers	ร่วมงานกับเรา
Press	ข่าวประชาสัมพันธ์
Company	บริษัท
Legal	ข้อมูลทางกฎหมาย
Privacy Policy	นโยบายความเป็นส่วนตัว
Terms of Use	ข้อกำหนดการใช้งาน
Cookie Policy	นโยบายคุกกี้
Thailand's trusted real estate marketplace. Find your perfect property with confidence.	ตลาดอสังหาริมทรัพย์ที่เชื่อถือได้ในประเทศไทย ค้นหาอสังหาริมทรัพย์ที่ใช่ได้อย่างมั่นใจ
Thailand Real Estate Marketplace	ตลาดอสังหาริมทรัพย์ในประเทศไทย
© 2026 PropertyLink Co., Ltd. All rights reserved.	© 2026 บริษัท PropertyLink จำกัด สงวนลิขสิทธิ์
Settings	การตั้งค่า
Preferences	การแสดงผล
Language	ภาษา
Currency Display	สกุลเงินที่แสดง
English (US)	อังกฤษ (สหรัฐอเมริกา)
Thai (ภาษาไทย)	ไทย
THB (฿)	บาท (THB)
USD ($)	ดอลลาร์สหรัฐ (USD)
Save Preferences	บันทึกการตั้งค่า
Save Changes	บันทึกการเปลี่ยนแปลง
Save changes	บันทึกการเปลี่ยนแปลง
Saving…	กำลังบันทึก…
Settings saved successfully	บันทึกการตั้งค่าแล้ว
Unable to load settings.	โหลดการตั้งค่าไม่ได้
Unable to save settings.	บันทึกการตั้งค่าไม่ได้
Invalid settings.	การตั้งค่าไม่ถูกต้อง
Your account changed. Please try again.	บัญชีมีการเปลี่ยนแปลง กรุณาลองใหม่
Customize your PropertyLink experience.	ปรับการแสดงผลของ PropertyLink ตามที่คุณต้องการ
Notification Preferences	การตั้งค่าการแจ้งเตือน
Notifications	การแจ้งเตือน
Unread notification badges	สัญลักษณ์แจ้งเตือนที่ยังไม่ได้อ่าน
Show unread counts and notification indicators in the header.	แสดงจำนวนและสัญลักษณ์การแจ้งเตือนที่ยังไม่ได้อ่านบริเวณเมนูด้านบน
Email Notifications	การแจ้งเตือนทางอีเมล
Push Notifications	การแจ้งเตือนบนเบราว์เซอร์
Marketing & Promotions	ข่าวสารและโปรโมชัน
Not available yet	ยังไม่เปิดให้บริการ
Email, browser push and marketing delivery are not connected yet.	ยังไม่ได้เชื่อมบริการส่งอีเมล การแจ้งเตือนบนเบราว์เซอร์ และข่าวสารโปรโมชัน
Two-Factor Authentication (2FA)	การยืนยันตัวตนสองขั้นตอน (2FA)
Two-factor authentication is not available yet.	ยังไม่เปิดให้บริการยืนยันตัวตนสองขั้นตอน
Security & Privacy	ความปลอดภัยและความเป็นส่วนตัว
Keep your account secure and manage your privacy settings.	ดูแลความปลอดภัยของบัญชีและจัดการความเป็นส่วนตัว
Changes apply after you save and are stored with your account.	การเปลี่ยนแปลงมีผลหลังบันทึก และจัดเก็บไว้กับบัญชีของคุณ
Prices are stored in THB. USD amounts are approximate reference conversions.	ราคาต้นฉบับจัดเก็บเป็นบาท ยอดเงิน USD เป็นค่าประมาณจากอัตราอ้างอิง
Exchange rates are unavailable. Prices remain in THB.	โหลดอัตราแลกเปลี่ยนไม่ได้ ราคายังคงแสดงเป็นบาท
Unable to load exchange rates.	โหลดอัตราแลกเปลี่ยนไม่ได้
Reference rate	อัตราอ้างอิง
European Central Bank	ธนาคารกลางยุโรป
Loading settings…	กำลังโหลดการตั้งค่า…
Retry	ลองใหม่
Sign In Required	กรุณาเข้าสู่ระบบ
Workspace access restricted	บัญชีของคุณไม่มีสิทธิ์เข้าถึงหน้านี้
Please sign in to view your settings.	กรุณาเข้าสู่ระบบเพื่อดูการตั้งค่า
Please sign in to view your account details.	กรุณาเข้าสู่ระบบเพื่อดูรายละเอียดบัญชี
Please sign in to access your buyer workspace.	กรุณาเข้าสู่ระบบเพื่อใช้งานพื้นที่ผู้ซื้อ
Sign In	เข้าสู่ระบบ
Sign in	เข้าสู่ระบบ
Login	เข้าสู่ระบบ
Logout	ออกจากระบบ
Register	สมัครสมาชิก
Back to sign in	กลับไปเข้าสู่ระบบ
Sign in to your account to continue	เข้าสู่ระบบบัญชีของคุณเพื่อดำเนินการต่อ
Create an account	สร้างบัญชี
Join PropertyLink to explore and list properties	เข้าร่วม PropertyLink เพื่อค้นหาและลงประกาศอสังหาริมทรัพย์
I am a	ประเภทบัญชี
Buyer	ผู้ซื้อ
Seller	ผู้ขาย
Admin	ผู้ดูแลระบบ
Owner	เจ้าของระบบ
Browse & save homes	ค้นหาและบันทึกอสังหาริมทรัพย์
List & sell properties	ลงประกาศและขายอสังหาริมทรัพย์
Manage the platform	จัดการแพลตฟอร์ม
Review property listings	ตรวจสอบประกาศอสังหาริมทรัพย์
First Name	ชื่อ
Last Name	นามสกุล
Email	อีเมล
Email Address	อีเมล
Email address	อีเมล
Phone Number	หมายเลขโทรศัพท์
Password	รหัสผ่าน
Confirm Password	ยืนยันรหัสผ่าน
Show password	แสดงรหัสผ่าน
Hide password	ซ่อนรหัสผ่าน
Forgot password?	ลืมรหัสผ่าน?
I agree to the	ฉันยอมรับ
and	และ
Find a place that	ค้นหาสถานที่
feels like home.	ที่ให้ความรู้สึกเหมือนบ้าน
Reset password	กู้รหัสผ่าน
Reset Password	กู้รหัสผ่าน
Enter your account email to request a password reset link.	กรอกอีเมลบัญชีเพื่อขอลิงก์กู้รหัสผ่าน
Request reset link	ขอลิงก์กู้รหัสผ่าน
Sending…	กำลังส่ง…
Development only: open reset link	สำหรับโหมดพัฒนา: เปิดลิงก์กู้รหัสผ่าน
If an active account exists, a password reset link will be sent. The link expires in 15 minutes.	หากมีบัญชีที่ใช้งานอยู่ ระบบจะส่งลิงก์กู้รหัสผ่านให้ ลิงก์มีอายุ 15 นาที
Password reset successfully.	ตั้งรหัสผ่านใหม่เรียบร้อยแล้ว
New password	รหัสผ่านใหม่
Current password	รหัสผ่านปัจจุบัน
Confirm new password	ยืนยันรหัสผ่านใหม่
Change Password	เปลี่ยนรหัสผ่าน
Update password	เปลี่ยนรหัสผ่าน
Updating…	กำลังเปลี่ยนรหัสผ่าน…
Resetting…	กำลังตั้งรหัสผ่านใหม่…
New passwords must match.	รหัสผ่านใหม่ทั้งสองช่องต้องตรงกัน
Passwords must match.	รหัสผ่านทั้งสองช่องต้องตรงกัน
Password updated. Other sessions have been signed out.	เปลี่ยนรหัสผ่านแล้ว และออกจากระบบบนอุปกรณ์อื่นแล้ว
Password reset. Please sign in with your new password.	ตั้งรหัสผ่านใหม่แล้ว กรุณาเข้าสู่ระบบด้วยรหัสผ่านใหม่
Current password is incorrect or your session has changed.	รหัสผ่านปัจจุบันไม่ถูกต้อง หรือเซสชันของคุณเปลี่ยนไป
Reset link is invalid or expired.	ลิงก์กู้รหัสผ่านไม่ถูกต้องหรือหมดอายุแล้ว
Reset link has already been used.	ลิงก์กู้รหัสผ่านนี้ถูกใช้แล้ว
Password reset email delivery is not configured.	ยังไม่ได้ตั้งค่าบริการส่งอีเมลกู้รหัสผ่าน
Enter OTP Code	กรอกรหัส OTP
Verify Your Phone	ยืนยันหมายเลขโทรศัพท์
Phone verification	การยืนยันหมายเลขโทรศัพท์
A 6-digit code has been sent to	ระบบส่งรหัส 6 หลักไปยัง
Use the demo code shown below.	ใช้รหัส OTP จำลองที่แสดงด้านล่าง
Demo OTP	OTP จำลอง
Phone verification is temporarily unavailable.	ไม่สามารถยืนยันเบอร์โทรศัพท์ได้ในขณะนี้
Enter the 6-digit code	กรอกรหัส 6 หลัก
Verify OTP	ยืนยันรหัส OTP
Development Mode	โหมดพัฒนา
Your OTP code is:	รหัส OTP ของคุณคือ:
Your account is ready to use.	บัญชีของคุณพร้อมใช้งานแล้ว
My Account	บัญชีของฉัน
My Profile	โปรไฟล์ของฉัน
Personal Information	ข้อมูลส่วนตัว
Email address cannot be changed.	ไม่สามารถเปลี่ยนอีเมลได้
Account updated successfully!	บันทึกข้อมูลบัญชีแล้ว
Profile updated.	บันทึกโปรไฟล์แล้ว
My Workspace	พื้นที่ทำงานของฉัน
Seller Dashboard	แดชบอร์ดผู้ขาย
Admin Panel	พื้นที่ผู้ดูแลระบบ
Owner Dashboard	แดชบอร์ดเจ้าของระบบ
Dashboard	แดชบอร์ด
Business Dashboard	แดชบอร์ดธุรกิจ
My Listings	ประกาศของฉัน
Inquiries	การสอบถาม
My Inquiries	การสอบถามของฉัน
Favorites	รายการโปรด
Saved Properties	อสังหาริมทรัพย์ที่บันทึกไว้
Saved properties	อสังหาริมทรัพย์ที่บันทึกไว้
No Saved Properties	ยังไม่มีรายการโปรด
No saved properties yet	ยังไม่มีรายการโปรด
You haven't saved any properties yet.	คุณยังไม่ได้บันทึกอสังหาริมทรัพย์ไว้
Browse properties and tap the heart icon to save ones you like.	ค้นหาอสังหาริมทรัพย์และกดรูปหัวใจเพื่อบันทึกรายการที่ถูกใจ
Sign in to view your saved properties.	เข้าสู่ระบบเพื่อดูรายการโปรด
No notifications	ไม่มีการแจ้งเตือน
Mark all as read	ทำเครื่องหมายว่าอ่านทั้งหมดแล้ว
Mark as read	ทำเครื่องหมายว่าอ่านแล้ว
Mark all notifications as read	ทำเครื่องหมายการแจ้งเตือนทั้งหมดว่าอ่านแล้ว
Unread	ยังไม่อ่าน
New	ใหม่
Read	อ่านแล้ว
Contacted	ติดต่อแล้ว
Spam	สแปม
Closed	ปิดแล้ว
New Inquiries	การสอบถามใหม่
No Inquiries Yet	ยังไม่มีการสอบถาม
No inquiries match your filter.	ไม่พบการสอบถามตามตัวกรอง
No buyer inquiries yet.	ยังไม่มีผู้ซื้อสอบถาม
Your reply	ข้อความตอบกลับ
Your Message	ข้อความของคุณ
Send Reply	ส่งข้อความตอบกลับ
Send Inquiry	ส่งคำถาม
Inquiry Sent!	ส่งคำถามแล้ว!
Your message has been sent to	ส่งข้อความของคุณไปยัง
. They will respond shortly.	แล้ว ผู้ขายจะติดต่อกลับเร็ว ๆ นี้
Waiting for the seller to respond.	รอผู้ขายตอบกลับ
Reopen	เปิดอีกครั้ง
You	คุณ
Reply sent successfully.	ส่งข้อความตอบกลับแล้ว
Search inquiries	ค้นหาการสอบถาม
Filter inquiries	กรองการสอบถาม
All	ทั้งหมด
Overview	ภาพรวม
Available	พร้อมขาย
Total Inquiries	การสอบถามทั้งหมด
Replied	ตอบกลับแล้ว
Welcome back	ยินดีต้อนรับกลับ
Welcome back, {name}!	ยินดีต้อนรับคุณ {name}!
Save favorites, contact sellers and track every inquiry in one place.	บันทึกรายการโปรด ติดต่อผู้ขาย และติดตามการสอบถามได้ในที่เดียว
Find Your	ค้นหา
Perfect Property	อสังหาริมทรัพย์ที่ใช่
Search properties across Thailand. Only approved listings appear in public search.	ค้นหาอสังหาริมทรัพย์ทั่วประเทศไทย ประกาศที่ผ่านการอนุมัติเท่านั้นจะแสดงในการค้นหาสาธารณะ
Search Properties	ค้นหาอสังหาริมทรัพย์
Search properties	ค้นหาอสังหาริมทรัพย์
Search by title or location...	ค้นหาจากชื่อหรือทำเล...
Explore Properties	ค้นหาอสังหาริมทรัพย์
Browse Properties	ดูอสังหาริมทรัพย์
Browse listings	ดูประกาศ
List Your Property	ลงประกาศอสังหาริมทรัพย์
Ready to Find Your Dream Property?	พร้อมค้นหาอสังหาริมทรัพย์ในฝันแล้วหรือยัง?
Explore approved listings or list your own property today. Our team is here to help.	ค้นหาประกาศที่ผ่านการอนุมัติ หรือลงประกาศอสังหาริมทรัพย์ของคุณวันนี้ ทีมงานพร้อมช่วยเหลือคุณ
Featured Properties	อสังหาริมทรัพย์แนะนำ
Featured properties	อสังหาริมทรัพย์แนะนำ
Handpicked listings for you	ประกาศที่คัดสรรเพื่อคุณ
View All Properties	ดูอสังหาริมทรัพย์ทั้งหมด
View All	ดูทั้งหมด
View all	ดูทั้งหมด
Browse by	เลือกตาม
Property Types	ประเภทอสังหาริมทรัพย์
Find the property type that suits your needs	เลือกประเภทอสังหาริมทรัพย์ที่เหมาะกับคุณ
Quick search:	ค้นหาด่วน:
Under ฿3M	ต่ำกว่า 3 ล้านบาท
House	บ้านเดี่ยว
Detached House	บ้านเดี่ยว
Single house	บ้านเดี่ยว
Condo	คอนโดมิเนียม
Condominium	คอนโดมิเนียม
Townhouse	ทาวน์เฮาส์
Vacant Land	ที่ดินเปล่า
Land	ที่ดิน
Commercial	อาคารพาณิชย์
Commercial Building	อาคารพาณิชย์
Private living with your own space	พื้นที่ส่วนตัวสำหรับการอยู่อาศัย
Urban living near the city	ใช้ชีวิตใกล้เมือง
Smart value for growing families	ความคุ้มค่าสำหรับครอบครัว
Build your dream from scratch	เริ่มสร้างฝันบนที่ดินของคุณ
Spaces made for business	พื้นที่สำหรับธุรกิจ
Why Choose PropertyLink	ทำไมต้องเลือก PropertyLink
Your Trusted Partner in Real Estate	พันธมิตรด้านอสังหาริมทรัพย์ที่คุณไว้วางใจ
Every property on PropertyLink is reviewed and approved by our admin team before publication. We ensure only genuine, accurate listings reach buyers.	ทุกประกาศบน PropertyLink ผ่านการตรวจสอบและอนุมัติโดยทีมงานก่อนเผยแพร่ เพื่อให้ผู้ซื้อได้รับข้อมูลที่ถูกต้องและน่าเชื่อถือ
Verified Listings	ประกาศที่ผ่านการตรวจสอบ
All properties reviewed before going live	ตรวจสอบทุกประกาศก่อนเผยแพร่
Quality Guaranteed	มั่นใจในคุณภาพ
Accurate descriptions and real photos only	รายละเอียดที่ถูกต้องและภาพถ่ายจริง
Trusted Community	ชุมชนที่น่าเชื่อถือ
Verified buyers, sellers, and agents	ผู้ซื้อ ผู้ขาย และตัวแทนที่ผ่านการตรวจสอบ
New listings this month	ประกาศใหม่เดือนนี้
Filters	ตัวกรอง
Category	ประเภท
All Categories	ทุกประเภท
Price Range	ช่วงราคา
Location	ทำเล
All Locations	ทุกทำเล
Min Bedrooms	จำนวนห้องนอนขั้นต่ำ
Any	ไม่จำกัด
+ bedrooms	 ห้องนอนขึ้นไป
Min Price (฿)	ราคาต่ำสุด (บาท)
Max Price (฿)	ราคาสูงสุด (บาท)
Newest First	ใหม่ล่าสุด
Price: Low to High	ราคา: ต่ำไปสูง
Price: High to Low	ราคา: สูงไปต่ำ
Clear All Filters	ล้างตัวกรองทั้งหมด
Clear Filters	ล้างตัวกรอง
Clear all	ล้างทั้งหมด
Clear filters	ล้างตัวกรอง
Clear search	ล้างคำค้นหา
Apply Filters	ใช้ตัวกรอง
Grid view	มุมมองตาราง
List view	มุมมองรายการ
{count} properties found	พบอสังหาริมทรัพย์ {count} รายการ
No properties found	ไม่พบอสังหาริมทรัพย์
Try adjusting your search or filters.	ลองปรับคำค้นหาหรือตัวกรอง
No approved properties are available yet.	ยังไม่มีประกาศที่ผ่านการอนุมัติ
Loading properties…	กำลังโหลดอสังหาริมทรัพย์…
Loading property…	กำลังโหลดอสังหาริมทรัพย์…
Loading favorites…	กำลังโหลดรายการโปรด…
Loading listings…	กำลังโหลดประกาศ…
Loading inquiries…	กำลังโหลดข้อความสอบถาม…
Unable to load inquiries.	โหลดข้อความสอบถามไม่ได้
Unable to load data.	โหลดข้อมูลไม่ได้
Loading listing…	กำลังโหลดประกาศ…
Loading your listings…	กำลังโหลดประกาศของคุณ…
Loading owner workspace data…	กำลังโหลดข้อมูลเจ้าของระบบ…
Loading review queue…	กำลังโหลดคิวตรวจสอบ…
Unable to load properties right now.	ไม่สามารถโหลดอสังหาริมทรัพย์ได้ในขณะนี้
Unable to load favorites.	โหลดรายการโปรดไม่ได้
Unable to load listings.	โหลดประกาศไม่ได้
Unable to load your favorites. Please try again.	โหลดรายการโปรดไม่ได้ กรุณาลองใหม่
Unable to load your listings. Please retry later.	โหลดประกาศของคุณไม่ได้ กรุณาลองอีกครั้งภายหลัง
Unable to load review queue.	โหลดคิวตรวจสอบไม่ได้
Unable to load owner workspace data. Retry when the API is available.	โหลดข้อมูลเจ้าของระบบไม่ได้ กรุณาลองอีกครั้งภายหลัง
Previous page	หน้าก่อนหน้า
Next page	หน้าถัดไป
Pagination	เปลี่ยนหน้ารายการ
. Page	 หน้า
of	จาก
· Filtered	· กรองแล้ว
For Sale	ประกาศขาย
View Details	ดูรายละเอียด
View Property	ดูอสังหาริมทรัพย์
Beds	ห้องนอน
Baths	ห้องน้ำ
Usable m²	พื้นที่ใช้สอย ตร.ม.
Land m²	ที่ดิน ตร.ม.
Area	พื้นที่
Property Details	รายละเอียดอสังหาริมทรัพย์
Property Not Found	ไม่พบอสังหาริมทรัพย์
Property Title	ชื่อประกาศ
Price	ราคา
Price (THB)	ราคา (บาท)
Bedrooms	ห้องนอน
Bathrooms	ห้องน้ำ
Usable Area	พื้นที่ใช้สอย
Usable Area (m²)	พื้นที่ใช้สอย (ตร.ม.)
Land Area (m²)	พื้นที่ดิน (ตร.ม.)
Land area (sq. wah)	พื้นที่ดิน (ตร.ว.)
Usable area (sq. m)	พื้นที่ใช้สอย (ตร.ม.)
Parking	ที่จอดรถ
Description	รายละเอียด
Features & Amenities	สิ่งอำนวยความสะดวก
Seller Contact	ข้อมูลติดต่อผู้ขาย
Contact Seller	ติดต่อผู้ขาย
Only buyers can send inquiries.	เฉพาะบัญชีผู้ซื้อเท่านั้นที่ส่งข้อความสอบถามได้
Only buyer accounts can reveal seller phone numbers.	เฉพาะบัญชีผู้ซื้อเท่านั้นที่ดูเบอร์โทรของผู้ขายได้
Contact seller	ติดต่อผู้ขาย
Contact a Seller	ติดต่อผู้ขาย
Verified Seller	ผู้ขายที่ยืนยันตัวตนแล้ว
Contact information not available.	ไม่มีข้อมูลติดต่อ
Listed	ลงประกาศเมื่อ
Published	เผยแพร่เมื่อ
Reference	เลขอ้างอิง
Similar Properties	อสังหาริมทรัพย์ที่คล้ายกัน
Share	แชร์
Call	โทร
Link	ลิงก์
Show phone number	แสดงหมายเลขโทรศัพท์
Contact phone	เบอร์โทรติดต่อ
Seller account email	อีเมลบัญชีผู้ขาย
Seller account phone	เบอร์โทรบัญชีผู้ขาย
Contact email	อีเมลติดต่อ
Title	ชื่อประกาศ
Create Listing	สร้างประกาศ
New Listing	ประกาศใหม่
Create your first property listing.	สร้างประกาศอสังหาริมทรัพย์แรกของคุณ
Basic Info	ข้อมูลพื้นฐาน
Basic Information	ข้อมูลพื้นฐาน
Photos	รูปภาพ
Photos:	รูปภาพ:
Features	สิ่งอำนวยความสะดวก
Review	ตรวจทาน
Review & Publish	ตรวจทานและส่งประกาศ
Choose photos	เลือกรูปภาพ
Add photos	เพิ่มรูปภาพ
Remove	ลบ
Cover	รูปปก
Make cover	ตั้งเป็นรูปปก
Photo uploads unavailable	ยังไม่เปิดให้อัปโหลดรูป
JPEG, PNG or WebP, up to 10 MB each.	ไฟล์ JPEG, PNG หรือ WebP ขนาดไม่เกิน 10 MB ต่อรูป
The first photo becomes the cover image shown in search results.	รูปแรกจะใช้เป็นรูปปกที่แสดงในผลการค้นหา
Select photos in the order you want them displayed.	เลือกรูปตามลำดับที่ต้องการแสดง
Listing submission requires 3–15 photos.	ต้องมีรูปภาพ 3–15 รูปก่อนส่งตรวจประกาศ
Listing submission requires 3–15 photos. Storage must be configured first.	ต้องมีรูปภาพ 3–15 รูปก่อนส่งตรวจประกาศ
photos already uploaded.	รูปอัปโหลดแล้ว
Upload 3–15 photos. The	อัปโหลดรูปภาพ 3–15 รูป โดย
first photo	รูปแรก
will be used as the cover image. JPEG, PNG, WebP — max 10 MB each.	จะใช้เป็นรูปปก รองรับ JPEG, PNG และ WebP ขนาดไม่เกิน 10 MB ต่อรูป
Review your listing before submitting. All required fields must be complete. Your listing reference will be assigned automatically upon submission.	ตรวจทานและกรอกข้อมูลที่จำเป็นให้ครบก่อนส่งตรวจ ระบบจะกำหนดเลขอ้างอิงประกาศโดยอัตโนมัติ
Save as Draft	บันทึกฉบับร่าง
Submit for Approval	ส่งขออนุมัติ
Submit	ส่งตรวจ
Continue	ถัดไป
Back	ย้อนกลับ
Edit	แก้ไข
Edit Listing	แก้ไขประกาศ
Delete	ลบ
Delete Draft	ลบฉบับร่าง
Are you sure you want to delete this draft listing? This action cannot be undone.	คุณต้องการลบฉบับร่างนี้หรือไม่? การดำเนินการนี้ไม่สามารถยกเลิกได้
View	ดู
Timeline	ประวัติสถานะ
Listing Timeline	ประวัติสถานะประกาศ
No timeline events to display.	ยังไม่มีประวัติสถานะ
Withdraw Listing	ถอนประกาศ
Withdraw this listing from public search?	ยืนยันการถอนประกาศออกจากหน้าค้นหาสาธารณะหรือไม่
Listing withdrawn.	ถอนประกาศแล้ว
Mark Sold	ทำเครื่องหมายว่าขายแล้ว
Draft	ฉบับร่าง
Pending	รอตรวจสอบ
Needs reply	รอตอบกลับ
Pending Review	รอตรวจสอบ
Pending review	รอตรวจสอบ
Search published listings	ค้นหาประกาศที่เผยแพร่
Title, reference, seller or location	ชื่อประกาศ เลขอ้างอิง ผู้ขาย หรือทำเล
All categories	ทุกประเภท
All provinces	ทุกจังหวัด
No published listings match your search.	ไม่พบประกาศที่เผยแพร่ตรงกับการค้นหา
Approved	อนุมัติแล้ว
Rejected	ไม่อนุมัติ
Revision Required	ต้องแก้ไข
Sold	ขายแล้ว
Hidden	ซ่อนแล้ว
Deleted	ลบแล้ว
Expired	หมดอายุ
Active	ใช้งานอยู่
Suspended	ระงับการใช้งาน
Disabled	ปิดใช้งาน
Pending Verification	รอยืนยันตัวตน
Listing Status Guide	คำอธิบายสถานะประกาศ
Recent Listings	ประกาศล่าสุด
Recent Inquiries	การสอบถามล่าสุด
Recent Admin Actions	การดำเนินการล่าสุดของผู้ดูแล
Actions	การดำเนินการ
Updated	อัปเดตเมื่อ
Submitted	ส่งตรวจเมื่อ
Status	สถานะ
Status after submit	สถานะหลังส่งตรวจ
Approval Queue	คิวอนุมัติประกาศ
Review Queue	คิวตรวจสอบ
Published listings	ประกาศที่เผยแพร่
All listings reviewed.	ตรวจสอบประกาศทั้งหมดแล้ว
No listing selected	ยังไม่ได้เลือกประกาศ
Select a listing from the queue to begin your review.	เลือกประกาศจากคิวเพื่อเริ่มตรวจสอบ
Listing Info	ข้อมูลประกาศ
Required Data Checklist	รายการข้อมูลที่จำเป็น
Complete the required data before approval.	กรุณาให้ข้อมูลที่จำเป็นครบถ้วนก่อนอนุมัติ
Review Actions	การตรวจสอบ
Approve	อนุมัติ
Reject	ไม่อนุมัติ
Needs Revision	ขอให้แก้ไข
Hide	ซ่อน
Hide Reason	เหตุผลในการซ่อน
Confirm Hide	ยืนยันการซ่อน
Rejection Reason	เหตุผลที่ไม่อนุมัติ
Confirm Rejection	ยืนยันไม่อนุมัติ
This message will be sent to the seller.	ข้อความนี้จะถูกส่งไปยังผู้ขาย
Revision Instructions	สิ่งที่ต้องแก้ไข
Describe exactly what the seller needs to fix or improve.	ระบุสิ่งที่ผู้ขายต้องแก้ไขหรือปรับปรุงให้ชัดเจน
Send to Seller	ส่งให้ผู้ขาย
Refresh	โหลดใหม่
Dismiss	ปิดข้อความ
This listing has been updated. Refresh before taking another action.	ประกาศนี้มีการเปลี่ยนแปลง กรุณาโหลดข้อมูลใหม่ก่อนดำเนินการต่อ
Reports	รายงาน
Listings Overview	ภาพรวมประกาศ
User Overview	ภาพรวมผู้ใช้
Listings by Category	ประกาศแยกตามประเภท
Recent Activity Timeline	กิจกรรมล่าสุด
Full Activity Logs	บันทึกกิจกรรมทั้งหมด
Audit Logs	บันทึกการตรวจสอบ
Admin Activity	กิจกรรมผู้ดูแล
Audit activity is not available from the current API.	ยังไม่สามารถแสดงบันทึกการตรวจสอบจาก API ปัจจุบันได้
Read-only audit record. Admins cannot edit or delete these records.	บันทึกการตรวจสอบเป็นแบบอ่านอย่างเดียว ผู้ดูแลไม่สามารถแก้ไขหรือลบได้
Manage	จัดการ
Manage Admins	จัดการผู้ดูแล
Admin Management	จัดการผู้ดูแลระบบ
These permissions apply to every Admin account. Changes take effect immediately.	สิทธิ์เหล่านี้มีผลกับผู้ดูแลระบบทุกบัญชี และมีผลทันทีเมื่อบันทึก
Assign an existing account as Admin	กำหนดบัญชีที่มีอยู่ให้เป็นผู้ดูแลระบบ
Account ID	รหัสบัญชี
Assign Admin	กำหนดเป็นผู้ดูแล
Replace this account’s current role with Admin and sign out its existing sessions.	แทนที่บทบาทปัจจุบันของบัญชีนี้เป็นผู้ดูแลระบบ และออกจากระบบทุกเซสชันเดิม
Approve listings	อนุมัติประกาศ
Reject listings	ปฏิเสธประกาศ
Request revisions	ขอแก้ไขประกาศ
Hide published listings	ซ่อนประกาศที่เผยแพร่
Confirm	ยืนยัน
Cancel	ยกเลิก
Close	ปิด
Go Home	กลับหน้าแรก
Something went wrong	เกิดข้อผิดพลาด
View History	ดูประวัติ
View full log	ดูบันทึกทั้งหมด
SMS verification is unavailable until an OTP provider is configured.	ยังไม่เปิดใช้การยืนยัน SMS จนกว่าจะเชื่อมผู้ให้บริการ OTP
Verification unavailable	ยังไม่เปิดให้ยืนยันตัวตน
Skip to main content	ข้ามไปเนื้อหาหลัก
Main navigation	เมนูหลัก
Mobile navigation	เมนูมือถือ
Workspace navigation	เมนูพื้นที่ทำงาน
Buyer navigation	เมนูผู้ซื้อ
Seller navigation	เมนูผู้ขาย
Owner navigation	เมนูเจ้าของระบบ
Admin navigation	เมนูผู้ดูแลระบบ
Account menu	เมนูบัญชี
Open menu	เปิดเมนู
Close sidebar	ปิดเมนูด้านข้าง
Close dialog	ปิดหน้าต่าง
Close notifications	ปิดการแจ้งเตือน
Close favorites	ปิดรายการโปรด
Close filters	ปิดตัวกรอง
Open filters	เปิดตัวกรอง
Close gallery	ปิดแกลเลอรี
Previous photo	รูปก่อนหน้า
Next photo	รูปถัดไป
Photo gallery	แกลเลอรีรูปภาพ
Add to favorites	เพิ่มรายการโปรด
Save to favorites	บันทึกในรายการโปรด
Remove from favorites	นำออกจากรายการโปรด
Share property	แชร์อสังหาริมทรัพย์
Sort properties	เรียงลำดับอสังหาริมทรัพย์
Breadcrumb	เส้นทางนำทาง
Property filters	ตัวกรองอสังหาริมทรัพย์
Property categories	ประเภทอสังหาริมทรัพย์
Contact section	ส่วนติดต่อเรา
About PropertyLink	เกี่ยวกับ PropertyLink
Hero section	ส่วนแนะนำ
Sidebar menu	เมนูด้านข้าง
Create listing steps	ขั้นตอนสร้างประกาศ
Admin management	จัดการผู้ดูแล
Edit listing	แก้ไขประกาศ
Optional: Drop a map pin for coordinates	ปักหมุดบนแผนที่เพื่อระบุพิกัด (ไม่บังคับ)
Bangkok, Chiang Mai...	กรุงเทพฯ เชียงใหม่...
Describe the property...	อธิบายรายละเอียดอสังหาริมทรัพย์...
e.g. Modern Family House	เช่น บ้านเดี่ยวสำหรับครอบครัว
Beautiful Thai villa with garden	บ้านพักพร้อมสวนในประเทศไทย
Hello, I'm interested in this property. Could we arrange a viewing?	สวัสดี สนใจอสังหาริมทรัพย์นี้ สามารถนัดเข้าชมได้ไหม?
Please sign in with a Seller account to list a property.	กรุณาเข้าสู่ระบบด้วยบัญชีผู้ขายเพื่อลงประกาศ
Property saved to favorites!	บันทึกลงรายการโปรดแล้ว
Property removed from favorites.	นำออกจากรายการโปรดแล้ว
Only buyer accounts can save properties.	บัญชีผู้ซื้อเท่านั้นที่สามารถบันทึกรายการโปรดได้
Only buyer accounts can contact a seller.	บัญชีผู้ซื้อเท่านั้นที่สามารถติดต่อผู้ขายได้
Unable to update favorites.	เปลี่ยนรายการโปรดไม่ได้
Unable to update notification.	เปลี่ยนสถานะการแจ้งเตือนไม่ได้
Some notifications could not be updated.	เปลี่ยนสถานะการแจ้งเตือนบางรายการไม่ได้
Some account data could not be loaded. Please refresh to retry.	โหลดข้อมูลบัญชีบางส่วนไม่ได้ กรุณาโหลดหน้าใหม่
Listing saved.	บันทึกประกาศแล้ว
Draft saved.	บันทึกฉบับร่างแล้ว
Draft deleted.	ลบฉบับร่างแล้ว
Photos uploaded.	อัปโหลดรูปแล้ว
Listing submitted for review.	ส่งประกาศให้ตรวจสอบแล้ว
Listing marked as sold.	ทำเครื่องหมายว่าขายแล้ว
Listing updated.	อัปเดตประกาศแล้ว
Admin permissions updated.	อัปเดตสิทธิ์ผู้ดูแลแล้ว
Admin assigned. Their existing sessions have been revoked.	กำหนดผู้ดูแลแล้ว และยกเลิกเซสชันเดิมของบัญชีนั้นแล้ว
Enter a title, valid price, category and location.	กรุณากรอกชื่อประกาศ ราคาที่ถูกต้อง ประเภท และทำเล
Add at least 3 photos before submitting.	เพิ่มรูปอย่างน้อย 3 รูปก่อนส่งตรวจ
Maximum 15 photos, 10 MB each.	เพิ่มรูปได้สูงสุด 15 รูป ขนาดไม่เกิน 10 MB ต่อรูป
Maximum 15 images, 10 MB each.	เพิ่มรูปได้สูงสุด 15 รูป ขนาดไม่เกิน 10 MB ต่อรูป
Reason required.	กรุณาระบุเหตุผล
Not tracked	ยังไม่มีข้อมูล
Not available	ไม่มีข้อมูล
Total Listings	ประกาศทั้งหมด
Total Views	ยอดเข้าชมทั้งหมด
Total Users	ผู้ใช้ทั้งหมด
Live	เผยแพร่อยู่
Buyers	ผู้ซื้อ
Sellers	ผู้ขาย
Admins	ผู้ดูแล
Contact Phone	เบอร์โทรติดต่อ
Contact Email	อีเมลติดต่อ
Country	ประเทศ
Province	จังหวัด
District	อำเภอ/เขต
Subdistrict	ตำบล/แขวง
Postal Code	รหัสไปรษณีย์
Enter a province.	กรุณากรอกจังหวัด
Unable to load categories.	ไม่สามารถโหลดหมวดหมู่ได้
Enter a province up to 200 characters.	กรุณากรอกจังหวัดไม่เกิน 200 ตัวอักษร
Enter a five-digit postal code.	กรอกรหัสไปรษณีย์ 5 หลัก
Invalid listing address.	ข้อมูลที่อยู่ประกาศไม่ถูกต้อง
Contact information (optional)	ข้อมูลติดต่อ (ไม่บังคับ)
LINE ID	ไอดี LINE
Invalid listing contact information.	ข้อมูลติดต่อในประกาศไม่ถูกต้อง
Your email and LINE ID appear on the published listing.	อีเมลและไอดี LINE จะแสดงเมื่อประกาศเผยแพร่
Enter a valid email address.	กรอกอีเมลให้ถูกต้อง
Thailand	ประเทศไทย
Private Pool	สระว่ายน้ำส่วนตัว
Garden	สวน
Gym	ห้องออกกำลังกาย
Security	ระบบรักษาความปลอดภัย
Air Conditioning	เครื่องปรับอากาศ
Near BTS	ใกล้ BTS
Near MRT	ใกล้ MRT
Pet Friendly	เลี้ยงสัตว์ได้
Furnished	ตกแต่งพร้อมอยู่
Smart Home	บ้านอัจฉริยะ
Solar Panels	แผงโซลาร์เซลล์
Loading listing…	กำลังโหลดประกาศ…
Loading timeline…	กำลังโหลดประวัติ…
Loading…	กำลังโหลด…`;

export const THAI_MESSAGES: Record<string,string> = Object.fromEntries(phrases.split('\n').map(row=>{const index=row.indexOf('\t');return [row.slice(0,index),row.slice(index+1)];}));
Object.assign(THAI_MESSAGES, {
  'Choose Buyer, Seller or Admin.': 'เลือกผู้ซื้อ ผู้ขาย หรือ Admin',
  'Added':'เพิ่มเมื่อ',
  'e.g. Please add more interior photos. The price seems unusually high — please add justification in the description.':'เช่น กรุณาเพิ่มรูปภายในให้มากขึ้น ราคาดูสูงกว่าปกติ กรุณาอธิบายเหตุผลในรายละเอียดประกาศ',
  'Please enter the OTP code.':'กรุณากรอกรหัส OTP',
  'Connection error':'เกิดข้อผิดพลาดในการเชื่อมต่อ',
  '← Change details or phone number':'← เปลี่ยนข้อมูลหรือเบอร์โทรศัพท์',
  'Account status':'สถานะบัญชี',
  'Explore Properties':'เริ่มสำรวจอสังหาฯ',
  'Verification successful!':'ยืนยันตัวตนสำเร็จ!',
  'Registration successful! Please verify OTP.':'สมัครสมาชิกสำเร็จ! กรุณายืนยันรหัส OTP',
  'Account verified and activated successfully!':'ยืนยันและเปิดใช้งานบัญชีเรียบร้อยแล้ว!',
  'Page {page} of {total}':'หน้า {page} จาก {total}',
  'Notifications — {count} unread':'การแจ้งเตือน — ยังไม่อ่าน {count} รายการ',
  'Active (phone verified)':'ใช้งานอยู่ (ยืนยันหมายเลขโทรศัพท์แล้ว)',
  'Submitting…':'กำลังส่งตรวจ…',
  'Enter a listing title and price.':'กรุณากรอกชื่อประกาศและราคา',
});
Object.assign(THAI_MESSAGES, {
  'Admin applications': 'คำขอสมัคร Admin',
  'No Admin applications.': 'ไม่มีคำขอสมัคร Admin',
  'Unable to load Admin applications.': 'โหลดคำขอสมัคร Admin ไม่สำเร็จ',
  'Unable to review application. It may already be reviewed or the account may already exist.': 'ดำเนินการไม่สำเร็จ คำขออาจถูกพิจารณาแล้วหรือมีบัญชีนี้อยู่แล้ว',
  'Create Admin account for': 'สร้างบัญชี Admin ให้',
  'Reject Admin application for': 'ปฏิเสธคำขอสมัคร Admin ของ',
  'Rejection reason': 'เหตุผลที่ปฏิเสธ',
  'Phone verified. Waiting for Owner approval.': 'ยืนยันเบอร์โทรแล้ว รอ Owner อนุมัติก่อนสร้างบัญชี Admin',
  'Pending Owner approval': 'รอ Owner อนุมัติ',
  'pending': 'รออนุมัติ', 'approved': 'อนุมัติแล้ว', 'rejected': 'ปฏิเสธแล้ว',
  'An application with this email is already pending.': 'มีคำขอที่ใช้อีเมลนี้รออยู่แล้ว',
  'An account with this email already exists.': 'มีบัญชีที่ใช้อีเมลนี้อยู่แล้ว',
});
Object.assign(THAI_MESSAGES, {
  'Review applicants and manage access to your admin team.': 'ตรวจสอบข้อมูลผู้สมัครและจัดการการเข้าถึงของทีมผู้ดูแลระบบ',
  'Display language': 'ภาษาที่แสดง',
  'Choose the language used across your workspace.': 'เลือกภาษาสำหรับการแสดงผลในพื้นที่ใช้งานของคุณ',
  'Pending review': 'รอพิจารณา',
  'Application status': 'สถานะคำขอ',
  'All applications': 'คำขอทั้งหมด',
  'Search applicants': 'ค้นหาผู้สมัคร',
  'No matching applications.': 'ไม่พบคำขอที่ตรงกับการค้นหา',
  'Try another name, email or status.': 'ลองค้นหาด้วยชื่อ อีเมล หรือสถานะอื่น',
  'Verified applications will appear here when someone applies.': 'คำขอที่ยืนยันตัวตนแล้วจะแสดงที่นี่เมื่อมีผู้สมัคร',
  'Applied on': 'สมัครเมื่อ',
  'Approve application': 'อนุมัติคำขอ',
  'Reject application': 'ปฏิเสธคำขอ',
  'Loading...': 'กำลังโหลด…',
  'Saving...': 'กำลังบันทึก…',
});
Object.assign(THAI_MESSAGES, {
  'listing': 'ประกาศ',
  'Single House': 'บ้านเดี่ยว',
  'Open gallery, photo {current} of {total}': 'เปิดแกลเลอรี รูปที่ {current} จาก {total}',
  '{title} — photo {number}': '{title} — รูปที่ {number}',
  'Photo {number}': 'รูปที่ {number}',
  '{count} views': 'เข้าชม {count} ครั้ง',
  'sq. wah': 'ตร.ว.',
  'Translating listing…': 'กำลังแปลประกาศ…',
  'Original text': 'ข้อความต้นฉบับ',
  'Translation is unavailable. Showing original text.': 'ขณะนี้ยังแปลประกาศไม่ได้ กำลังแสดงข้อความต้นฉบับ',
  'Automatic translation': 'คำแปลอัตโนมัติ',
  'Translated text': 'คำแปล',
  'Appointed on': 'แต่งตั้งเมื่อ',
  'listing permission': 'สิทธิ์ตรวจประกาศ',
  'listing permissions': 'สิทธิ์ตรวจประกาศ',
  'Manage {name}': 'จัดการ {name}',
  'Refresh workspace': 'โหลดข้อมูลพื้นที่ใช้งานใหม่',
  'Search by name or email': 'ค้นหาด้วยชื่อหรืออีเมล',
  'Searching accounts…': 'กำลังค้นหาบัญชี…',
  'Unable to search accounts.': 'ค้นหาบัญชีไม่สำเร็จ',
  'No eligible accounts found.': 'ไม่พบบัญชีที่สามารถแต่งตั้งได้',
  'Account search results': 'ผลการค้นหาบัญชี',
  'Enter between 2 and 100 characters.': 'กรอกข้อความระหว่าง 2 ถึง 100 ตัวอักษร',
  'This account is already an Admin.': 'บัญชีนี้เป็นผู้ดูแลระบบอยู่แล้ว',
  'Unable to load audit logs.': 'โหลดบันทึกการตรวจสอบไม่สำเร็จ',
  'Loading audit logs...': 'กำลังโหลดบันทึกการตรวจสอบ…',
  'No audit events yet.': 'ยังไม่มีบันทึกการตรวจสอบ',
  'Audit events: {count}': 'บันทึกทั้งหมด {count} รายการ',
  'Granted': 'ได้รับสิทธิ์',
  'Not granted': 'ไม่ได้รับสิทธิ์',
  'Inactive': 'ไม่ได้ใช้งาน',
  'Banned': 'ถูกระงับถาวร',
  'unassigned': 'ยังไม่มีบทบาท',
  'admin': 'ผู้ดูแลระบบ',
  'buyer': 'ผู้ซื้อ',
  'seller': 'ผู้ขาย',
  'ADMIN_ROLE_ASSIGNED': 'แต่งตั้งผู้ดูแลระบบ',
  'View counts started when tracking was enabled. Repeat visits from the same browser within 30 minutes are counted once.': 'เริ่มเก็บยอดเข้าชมเมื่อเปิดระบบนี้ การเปิดประกาศเดิมซ้ำจากเบราว์เซอร์เดียวกันภายใน 30 นาทีจะนับครั้งเดียว',
  'Loading translation…': 'กำลังโหลดคำแปล…',
  'Show original': 'ดูต้นฉบับ',
  'Show translation': 'ดูคำแปล',
  'Not tracked': 'ยังไม่เก็บข้อมูล',
  'Audit Events': 'เหตุการณ์ที่บันทึก',
  'DRAFT': 'ฉบับร่าง',
  'PENDING': 'รอตรวจสอบ',
  'APPROVED': 'อนุมัติแล้ว',
  'APPROVE': 'อนุมัติประกาศ',
  'REJECT': 'ปฏิเสธประกาศ',
  'REQUEST_REVISION': 'ขอให้แก้ไขประกาศ',
  'HIDE': 'ซ่อนประกาศ',
  'REJECTED': 'ปฏิเสธแล้ว',
  'REVISION_REQUIRED': 'ต้องแก้ไข',
  'SOLD': 'ขายแล้ว',
  'CLOSED': 'ปิดแล้ว',
  'HIDDEN': 'ซ่อนแล้ว',
  's': '',
  'awaiting review': 'รอการตรวจสอบ',
  'm²': 'ตร.ม.',
  'permission': 'สิทธิ์',
  'System': 'ระบบ',
  'Property marketplace for Thailand': 'ตลาดซื้อขายอสังหาริมทรัพย์ในประเทศไทย',
  'Provide a clear reason for rejection so the seller can improve their listing...': 'ระบุเหตุผลที่ปฏิเสธอย่างชัดเจน เพื่อให้ผู้ขายปรับปรุงประกาศได้…',
  'Reason for hiding this listing...': 'ระบุเหตุผลที่ซ่อนประกาศนี้…',
  'We could not load this listing. Please try again.': 'โหลดประกาศไม่สำเร็จ กรุณาลองอีกครั้ง',
  'This listing may have been removed or is no longer available.': 'ประกาศนี้อาจถูกลบหรือไม่พร้อมแสดงแล้ว',
  'Views not tracked': 'ยังไม่มีการเก็บจำนวนการเข้าชม',
  'Saved': 'บันทึกแล้ว',
  'Save': 'บันทึก',
  'Loading phone…': 'กำลังโหลดเบอร์โทร…',
  'e.g. 3,000,000': 'เช่น 3,000,000',
  'e.g. 15,000,000': 'เช่น 15,000,000',
  'PROP-2026-XXXXXX (auto)': 'PROP-2026-XXXXXX (อัตโนมัติ)',
  'From': 'จาก',
  'To': 'ถึง',
  '· Replied': '· ตอบแล้ว',
  'Reply Again': 'ตอบกลับอีกครั้ง',
  'Reply': 'ตอบกลับ',
  'Close Inquiry': 'ปิดการสอบถาม',
  'Contact a seller from any property page to start a conversation.': 'ติดต่อผู้ขายจากหน้าประกาศเพื่อเริ่มการสนทนา',
  'Buyer inquiries about your listings will show up here.': 'ข้อความสอบถามเกี่ยวกับประกาศของคุณจะแสดงที่นี่',
  'Create Account & Verify OTP': 'สร้างบัญชีและยืนยัน OTP',
  'Grant': 'ให้สิทธิ์',
  'Revoke': 'ถอนสิทธิ์',
  'for all Admins?': 'สำหรับผู้ดูแลระบบทุกบัญชีหรือไม่?',
  'ADMIN_APPLICATION_APPROVED': 'อนุมัติคำขอสมัครผู้ดูแลระบบ',
  'ADMIN_APPLICATION_REJECTED': 'ปฏิเสธคำขอสมัครผู้ดูแลระบบ',
  'ADMIN_PERMISSION_GRANTED': 'เพิ่มสิทธิ์ผู้ดูแลระบบ',
  'ADMIN_PERMISSION_REVOKED': 'ถอนสิทธิ์ผู้ดูแลระบบ',
  'Demo contact details': 'ข้อมูลติดต่อจำลอง',
  'Approved by {name}': 'อนุมัติโดย {name}',
});
const ENGLISH_MESSAGES: Record<string,string> = Object.fromEntries(Object.entries(THAI_MESSAGES).filter(([,th])=>th.length>0).map(([en,th])=>[th,en]));
Object.assign(ENGLISH_MESSAGES,{
  'กรอกรหัส 6 หลัก':'Enter the 6-digit code',
  'ยืนยันรหัส OTP':'Verify OTP',
  'ระบบได้ส่งรหัส OTP 6 หลัก ไปที่เบอร์':'A 6-digit code has been sent to',
  'สภาวะจำลอง (Development Mode):':'Development Mode',
  'รหัส OTP ของคุณคือ:':'Your OTP code is:',
  'เข้าสู่ PropertyLink บัญชีของคุณพร้อมใช้งานแล้ว':'Your account is ready to use.',
  'ACTIVE (ยืนยัน OTP แล้ว)':'Active (phone verified)',
  'กำลังบันทึก...':'Saving…',
  'กำลังส่งตรวจ...':'Submitting…',
  'กรุณากรอกชื่อประกาศและราคา':'Enter a listing title and price.',
  'ส่งประกาศขออนุมัติเรียบร้อยแล้ว!':'Listing submitted for review.',
});
export function translate(value:unknown,language:Language,variables?:Record<string,string|number>):string {
  if(value===undefined||value===null)return '';
  const text=String(value),key=text.replace(/\s+/g,' ').trim();
  const english=ENGLISH_MESSAGES[key]||key;
  let output=language==='th'?(THAI_MESSAGES[english]??english):english;
  if(variables)for(const [name,replacement] of Object.entries(variables))output=output.split(`{${name}}`).join(String(replacement));
  const welcome=key.match(/^Welcome back, (.+)!$/)||key.match(/^ยินดีต้อนรับคุณ (.+)!$/);
  if(welcome)output=language==='th'?`ยินดีต้อนรับคุณ ${welcome[1]}!`:`Welcome back, ${welcome[1]}!`;
  return output;
}
