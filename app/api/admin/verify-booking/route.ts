import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/middleware';

export async function POST(request: NextRequest) {
  try {
    // Check admin authentication
    const authError = requireAdmin(request);
    if (authError) return authError;

    const body = await request.json();
    let qrData;

    // Handle both JSON string and object formats
    if (typeof body.qrData === 'string') {
      try {
        qrData = JSON.parse(body.qrData);
      } catch (e) {
        // If parsing fails, try using qrData directly as object
        qrData = body.qrData;
      }
    } else {
      qrData = body.qrData || body;
    }

    const { bookingId } = qrData;

    // Validation
    if (!bookingId) {
      return NextResponse.json(
        { 
          status: 'invalid',
          message: 'Invalid QR code: Missing booking ID' 
        },
        { status: 400 }
      );
    }

    // Find booking
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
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

    // Check if booking exists
    if (!booking) {
      return NextResponse.json(
        { 
          status: 'invalid',
          message: 'Booking not found' 
        },
        { status: 404 }
      );
    }

    // Check if already used
    if (booking.isUsed) {
      return NextResponse.json(
        { 
          status: 'already_used',
          message: 'This ticket has already been used',
          booking: {
            id: booking.id,
            verifiedAt: booking.verifiedAt,
            ride: booking.ride.name,
            user: booking.user.name,
          }
        },
        { status: 200 }
      );
    }

    // Verify and mark as used
    const updatedBooking = await prisma.booking.update({
      where: { id: bookingId },
      data: {
        isUsed: true,
        verifiedAt: new Date(),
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

    return NextResponse.json(
      { 
        status: 'valid',
        message: 'Ticket verified successfully',
        booking: {
          id: updatedBooking.id,
          ride: updatedBooking.ride.name,
          user: updatedBooking.user.name,
          quantity: updatedBooking.quantity,
          date: updatedBooking.date,
          verifiedAt: updatedBooking.verifiedAt,
        }
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Verify booking error:', error);
    return NextResponse.json(
      { 
        status: 'invalid',
        message: 'Internal server error' 
      },
      { status: 500 }
    );
  }
}

