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
    const { rideId, tickets } = body;

    // Validation
    if (!rideId || tickets === undefined) {
      return NextResponse.json(
        { error: 'Ride ID and number of tickets are required' },
        { status: 400 }
      );
    }

    const ticketCount = parseInt(tickets);
    if (isNaN(ticketCount) || ticketCount < 1) {
      return NextResponse.json(
        { error: 'Number of tickets must be at least 1' },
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
    const totalPrice = ride.price * ticketCount;

    // Generate QR code data (text string)
    const qrCodeData = JSON.stringify({
      bookingId: `booking_${Date.now()}_${Math.random().toString(36).substring(7)}`,
      userId: user.userId,
      rideId: rideId,
      timestamp: new Date().toISOString(),
    });

    // Create booking
    const booking = await prisma.booking.create({
      data: {
        userId: user.userId,
        rideId,
        quantity: ticketCount,
        totalPrice,
        date: new Date(), // Booking date is now
        status: 'active',
        qrCode: qrCodeData, // Store QR text data, not image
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

    // Update QR code with actual booking ID
    const updatedQrCodeData = JSON.stringify({
      bookingId: booking.id,
      userId: user.userId,
      rideId: rideId,
      timestamp: new Date().toISOString(),
    });

    const updatedBooking = await prisma.booking.update({
      where: { id: booking.id },
      data: { qrCode: updatedQrCodeData },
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

