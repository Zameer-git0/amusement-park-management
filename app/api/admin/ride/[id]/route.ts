import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/middleware';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Check admin authentication
    const authError = requireAdmin(request);
    if (authError) return authError;

    const { id } = await params;
    const body = await request.json();
    const { name, description, price, image } = body;

    // Check if ride exists
    const existingRide = await prisma.ride.findUnique({
      where: { id },
    });

    if (!existingRide) {
      return NextResponse.json(
        { error: 'Ride not found' },
        { status: 404 }
      );
    }

    // Update ride
    const ride = await prisma.ride.update({
      where: { id },
      data: {
        name: name || existingRide.name,
        description: description || existingRide.description,
        price: price !== undefined ? parseFloat(price) : existingRide.price,
        image: image !== undefined ? (image || null) : existingRide.image,
      },
    });

    return NextResponse.json(ride, { status: 200 });
  } catch (error) {
    console.error('Update ride error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Check admin authentication
    const authError = requireAdmin(request);
    if (authError) return authError;

    const { id } = await params;

    // Check if ride exists
    const existingRide = await prisma.ride.findUnique({
      where: { id },
    });

    if (!existingRide) {
      return NextResponse.json(
        { error: 'Ride not found' },
        { status: 404 }
      );
    }

    // Delete ride
    await prisma.ride.delete({
      where: { id },
    });

    return NextResponse.json(
      { message: 'Ride deleted successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Delete ride error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

