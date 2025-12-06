import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/middleware';

export async function POST(request: NextRequest) {
  try {
    // Check admin authentication
    const authError = requireAdmin(request);
    if (authError) return authError;

    const body = await request.json();
    const { name, description, price, image } = body;

    // Validation
    if (!name || !description || price === undefined) {
      return NextResponse.json(
        { error: 'Name, description, and price are required' },
        { status: 400 }
      );
    }

    // Create ride
    const ride = await prisma.ride.create({
      data: {
        name,
        description,
        price: parseFloat(price),
        image: image || null,
      },
    });

    return NextResponse.json(ride, { status: 201 });
  } catch (error) {
    console.error('Create ride error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

