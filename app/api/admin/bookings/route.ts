import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/middleware';

export async function GET(request: NextRequest) {
  try {
    // Check admin authentication
    const authError = requireAdmin(request);
    if (authError) return authError;

    // Get query parameters
    const searchParams = request.nextUrl.searchParams;
    const search = searchParams.get('search') || '';
    const statusFilter = searchParams.get('status') || 'all';
    const sort = searchParams.get('sort') || 'newest';

    // Build where clause for filtering
    const whereConditions: any[] = [];

    // Status filter
    if (statusFilter === 'active') {
      whereConditions.push({
        isUsed: false,
        status: { not: 'used' },
      });
    } else if (statusFilter === 'used') {
      whereConditions.push({
        OR: [
          { isUsed: true },
          { status: 'used' },
        ],
      });
    }

    // Search filter (booking ID or user email)
    if (search) {
      whereConditions.push({
        OR: [
          { id: { contains: search } },
          { user: { email: { contains: search } } },
        ],
      });
    }

    // Combine all conditions with AND
    const where = whereConditions.length > 0 ? { AND: whereConditions } : {};

    // Build orderBy clause
    const orderBy: any = {};
    if (sort === 'newest') {
      orderBy.createdAt = 'desc';
    } else if (sort === 'oldest') {
      orderBy.createdAt = 'asc';
    }

    // Fetch bookings with filters
    const bookings = await prisma.booking.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        ride: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy,
    });

    // Transform bookings to include computed status
    const transformedBookings = bookings.map((booking) => ({
      id: booking.id,
      userId: booking.userId,
      rideId: booking.rideId,
      quantity: booking.quantity,
      totalPrice: booking.totalPrice,
      date: booking.date,
      status: booking.isUsed || booking.status === 'used' ? 'used' : 'active',
      qrCode: booking.qrCode,
      isUsed: booking.isUsed,
      verifiedAt: booking.verifiedAt,
      createdAt: booking.createdAt,
      user: booking.user,
      ride: booking.ride,
    }));

    return NextResponse.json(transformedBookings, { status: 200 });
  } catch (error) {
    console.error('Get admin bookings error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

