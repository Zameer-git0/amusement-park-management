import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';

export async function POST(req: Request) {
  try {
    const { email, otp } = await req.json();

    // Validation
    if (!email || !otp) {
      return NextResponse.json(
        { error: 'Email and OTP are required' },
        { status: 400 }
      );
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Find OTP record - check if exists and not expired
    const existing = await prisma.OTP.findFirst({
      where: {
        email: normalizedEmail,
        code: otp.trim(),
        expiresAt: { gt: new Date() },
      },
    });

    if (!existing) {
      return NextResponse.json(
        { error: 'Invalid or expired OTP' },
        { status: 400 }
      );
    }

    // Find or create user
    let user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user) {
      // Create user without name - they'll complete profile after OTP verification
      user = await prisma.user.create({
        data: {
          email: normalizedEmail,
          name: null, // User must complete profile
          role: normalizedEmail === 'admin@park.com' ? 'admin' : 'user',
        },
      });
    }

    // Delete all OTPs for this email after successful verification
    await prisma.OTP.deleteMany({ where: { email: normalizedEmail } });

    // Normalize role to lowercase for consistency
    const normalizedRole = user.role.toLowerCase();

    // Check if user needs to complete profile (name is null or empty)
    const needsProfileCompletion = !user.name || user.name.trim() === '';

    // Generate JWT token payload
    const tokenPayload: {
      userId: string;
      email: string;
      role: string;
      name?: string;
    } = {
      userId: user.id,
      email: user.email,
      role: normalizedRole,
    };

    // Include name in token if it exists
    if (user.name) {
      tokenPayload.name = user.name;
    }

    const token = jwt.sign(
      tokenPayload,
      process.env.JWT_SECRET || 'your-secret-key-change-this-in-production',
      { expiresIn: '7d' }
    );

    // Set HTTP-only cookie
    (await cookies()).set({
      name: 'token',
      value: token,
      httpOnly: true,
      path: '/',
      maxAge: 60 * 60 * 24 * 7, // 7 days
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
    });

    // Determine redirect based on profile completion status
    if (!user.name) {
      return NextResponse.json({
        redirect: "/user/complete-profile",
        token,
      });
    }

    return NextResponse.json({
      redirect: normalizedRole === 'admin' ? '/admin/dashboard' : '/user/dashboard',
      token,
    });
  } catch (err) {
    console.error('Verify OTP Error:', err);
    return NextResponse.json(
      { error: 'Server error' },
      { status: 500 }
    );
  }
}

