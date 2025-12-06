import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from './auth';

export function requireAuth(request: NextRequest): NextResponse | null {
  const user = getAuthUser(request);
  if (!user) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    );
  }
  return null;
}

export function requireAdmin(request: NextRequest): NextResponse | null {
  const user = getAuthUser(request);
  if (!user) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    );
  }
  if (user.role.toLowerCase() !== 'admin') {
    return NextResponse.json(
      { error: 'Forbidden - Admin access required' },
      { status: 403 }
    );
  }
  return null;
}

