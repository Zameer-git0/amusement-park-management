import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const rides = await prisma.ride.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json(rides, { status: 200 });
  } catch (error) {
    console.error('Get rides error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

