import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/middleware';
import { getAuthUser } from '@/lib/auth';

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
    const { rideId, quantity } = body;

    // Validation
    if (!rideId || !quantity) {
      return NextResponse.json(
        { error: 'Ride ID and quantity are required' },
        { status: 400 }
      );
    }

    const qty = parseInt(quantity, 10);
    if (isNaN(qty) || qty < 1) {
      return NextResponse.json(
        { error: 'Quantity must be at least 1' },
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
    const totalPrice = ride.price * qty;

    // Create booking first (we need the booking ID for QR code)
    const booking = await prisma.booking.create({
      data: {
        userId: user.userId,
        rideId,
        quantity: qty,
        totalPrice,
        date: new Date(),
        status: 'active',
        qrCode: '', // Temporary, will update after QR generation
        isUsed: false,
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

    // Generate QR code string in format: bookingId:userId:rideId
    const qrCode = `${booking.id}:${user.userId}:${rideId}`;

    // Update booking with QR code
    const updatedBooking = await prisma.booking.update({
      where: { id: booking.id },
      data: { qrCode: qrCode },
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

    return NextResponse.json({
      success: true,
      bookingId: booking.id,
    }, { status: 201 });
  } catch (error) {
    console.error('Booking creation error:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Internal server error',
        message: 'Failed to create booking'
      },
      { status: 500 }
    );
  }
}

