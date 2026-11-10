import { createHash, randomInt } from 'crypto';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { withUserContext } from '@/lib/db-session';
import { assignUserRole } from '@/lib/user-role';

import { hashPassword } from "@/lib/password";

function hashOtp(code: string): string {
  return createHash('sha256').update(code).digest('hex');
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const firstName = typeof body.firstName === 'string' ? body.firstName.trim() : '';
    const lastName = typeof body.lastName === 'string' ? body.lastName.trim() : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
    const roleCode = typeof body.role === 'string' ? body.role.trim().toLowerCase() : 'buyer';
    const consentAccepted = body.termsAccepted === true;

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 });
    }
    if (password.length < 8 || password.length > 128) {
      return NextResponse.json({ error: 'Password must be between 8 and 128 characters.' }, { status: 400 });
    }
    if (!firstName || firstName.length > 100 || !lastName || lastName.length > 100) {
      return NextResponse.json({ error: 'First name and last name are required.' }, { status: 400 });
    }
    if (!/^\+?[0-9]{8,15}$/.test(phone)) {
      return NextResponse.json({ error: 'Enter a valid phone number.' }, { status: 400 });
    }
    if (!['buyer', 'seller', 'admin'].includes(roleCode)) {
      return NextResponse.json({ error: 'Choose Buyer, Seller or Admin.' }, { status: 400 });
    }
    if (!consentAccepted) {
      return NextResponse.json({ error: 'Accept the Terms of Use and Privacy Policy to continue.' }, { status: 400 });
    }

    // Only an explicit server configuration enables the existing simulator in production.
    if (process.env.NODE_ENV === 'production' && process.env.REGISTRATION_OTP_MODE !== 'demo') {
      return NextResponse.json({ error: 'Phone verification is temporarily unavailable.' }, { status: 503 });
    }

    const targetRole = await prisma.role.findUnique({ where: { code: roleCode } });
    if (!targetRole) return NextResponse.json({ error: 'The selected account type is unavailable.' }, { status: 503 });
    const existing = await prisma.user.findFirst({ where: { OR: [{ email }, { phone }] }, select: { email: true, phone: true } });
    if (existing) {
      return NextResponse.json({ error: 'An account with this email or phone number already exists.' }, { status: 409 });
    }

    const otpCode = randomInt(100000, 1000000).toString();
    const otpHash = hashOtp(otpCode);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
    const acceptedAt = new Date();
    const passwordHash = await hashPassword(password);
    const result = await withUserContext(null, async (tx) => {
      await tx.$queryRaw`SELECT set_config('app.registration_email', ${email}, true),
        set_config('app.registration_phone', ${phone}, true)`;
      await tx.$executeRaw`DELETE FROM admin_applications
        WHERE (email=${email} OR phone=${phone}) AND status='pending_verification' AND otp_expires_at <= now()`;
      const pending = await tx.$queryRaw<Array<{ id: string }>>`
        SELECT id FROM admin_applications WHERE (email=${email} OR phone=${phone})
        AND status IN ('pending_verification','pending') LIMIT 1`;
      if (pending.length) return null;
      if (roleCode === 'admin') {
        const [application] = await tx.$queryRaw<Array<{ id: string }>>`
          INSERT INTO admin_applications (email,phone,first_name,last_name,password_hash,otp_hash,otp_expires_at)
          VALUES (${email},${phone},${firstName},${lastName},${passwordHash},${otpHash},${expiresAt}) RETURNING id`;
        return { id: application.id, phone, status: 'pending_verification' };
      }
      const user = await tx.user.create({
        data: {
          email,
          password_hash: passwordHash,
          firstName,
          lastName,
          phone,
          status: 'pending_verification',
          pdpa_accepted_at: acceptedAt,
        },
      });
      await tx.$queryRaw`SELECT set_config('app.user_id', ${user.id}, true)`;
      await tx.otp_verifications.create({
        data: {
          user_id: user.id,
          phone,
          otp_code: otpHash,
          purpose: 'register',
          expires_at: expiresAt,
        },
      });
      await assignUserRole(tx, user.id, targetRole.id);
      await tx.user_consents.createMany({
        data: ['terms_of_service', 'pdpa'].map((consent_type) => ({
          user_id: user.id,
          consent_type,
          version: '1.0',
          is_accepted: true,
          accepted_at: acceptedAt,
        })),
      });
      return user;
    });

    if (!result) return NextResponse.json({ error: 'An application with this email or phone number is already pending.' }, { status: 409 });
    return NextResponse.json({
      message: 'Enter the demo OTP shown on screen.',
      userId: result.id,
      phone: result.phone,
      status: result.status,
      deliveryConfigured: false,
      devOtp: otpCode,
    }, { status: 201 });
  } catch (error: any) {
    console.error('[Register failed]', error?.name, error?.code);
    if (error?.code === 'P2002' || (error?.code === 'P2010' && error.meta?.code === '23505')) {
      return NextResponse.json({ error: 'An account with this email or phone number already exists.' }, { status: 409 });
    }
    return NextResponse.json({ error: 'Unable to register right now.' }, { status: 503 });
  }
}
