import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/middleware';

export async function POST(request: NextRequest) {
  try {
    // Check admin authentication
    const authError = requireAdmin(request);
    if (authError) return authError;

    const body = await request.json();
    const { qrCode } = body;

    // Validation
    if (!qrCode) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'QR code is required' 
        },
        { status: 400 }
      );
    }

    // Find booking where qrCode matches
    // qrCode can be either the JSON string stored in DB or a parsed object
    let booking = null;
    
    // Try to find by exact qrCode match
    booking = await prisma.booking.findFirst({
      where: {
        qrCode: qrCode,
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

    // If not found, try parsing qrCode as JSON and searching by bookingId
    if (!booking) {
      try {
        const qrData = typeof qrCode === 'string' ? JSON.parse(qrCode) : qrCode;
        if (qrData.bookingId) {
          booking = await prisma.booking.findUnique({
            where: {
              id: qrData.bookingId,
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
        }
      } catch (e) {
        // If parsing fails, booking remains null
      }
    }

    // If booking not found
    if (!booking) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Invalid ticket' 
        },
        { status: 404 }
      );
    }

    // Check if ticket is already used (status !== "active")
    if (booking.status !== 'active') {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Ticket already used',
          booking: {
            id: booking.id,
            ride: booking.ride.name,
            user: booking.user.name || booking.user.email,
            quantity: booking.quantity,
            status: booking.status,
          }
        },
        { status: 200 }
      );
    }

    // Update booking status to "used"
    const updatedBooking = await prisma.booking.update({
      where: { id: booking.id },
      data: {
        status: 'used',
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
        success: true, 
        message: 'Ticket verified successfully',
        booking: {
          id: updatedBooking.id,
          ride: updatedBooking.ride.name,
          user: updatedBooking.user.name || updatedBooking.user.email,
          quantity: updatedBooking.quantity,
          date: updatedBooking.date,
          verifiedAt: updatedBooking.verifiedAt,
        }
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Verify ticket error:', error);
    return NextResponse.json(
      { 
        success: false, 
        message: 'Internal server error' 
      },
      { status: 500 }
    );
  }
}

