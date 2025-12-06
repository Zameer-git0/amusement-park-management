import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/middleware';
import { getAuthUser } from '@/lib/auth';
import QRCode from 'qrcode';

export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const authError = requireAuth(request);
    if (authError) return authError;

    const user = getAuthUser(request);
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { rideId, quantity, date } = body;

    // Validation
    if (!rideId || !quantity || !date) {
      return NextResponse.json(
        { error: 'Ride ID, quantity, and date are required' },
        { status: 400 }
      );
    }

    // Verify ride exists
    const ride = await prisma.ride.findUnique({
      where: { id: rideId },
    });

    if (!ride) {
      return NextResponse.json(
        { error: 'Ride not found' },
        { status: 404 }
      );
    }

    // Calculate total price
    const totalPrice = ride.price * quantity;

    // Create booking first (we need the booking ID for QR code)
    const booking = await prisma.booking.create({
      data: {
        userId: user.userId,
        rideId,
        quantity,
        totalPrice,
        date: new Date(date),
        status: 'pending',
        qrCode: '', // Temporary, will update after QR generation
      },
      include: {
        ride: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    // Generate QR code data
    const qrData = JSON.stringify({
      bookingId: booking.id,
      userId: user.userId,
      rideId: rideId,
      timestamp: new Date().toISOString(),
    });

    // Generate QR code as base64 PNG
    const qrCodeBase64 = await QRCode.toDataURL(qrData, {
      type: 'image/png',
      width: 300,
      margin: 2,
    });

    // Update booking with QR code
    const updatedBooking = await prisma.booking.update({
      where: { id: booking.id },
      data: { qrCode: qrCodeBase64 },
      include: {
        ride: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return NextResponse.json(updatedBooking, { status: 201 });
  } catch (error) {
    console.error('Booking error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

