import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";

export async function POST(req: Request) {
  try {
    const { name } = await req.json();
    const cookieHeader = req.headers.get("cookie") || "";
    const token = cookieHeader.split("token=")[1]?.split(";")[0];

    if (!token) return NextResponse.json({ success: false });

    const decoded: any = jwt.verify(token, process.env.JWT_SECRET!);

    await prisma.user.update({
      where: { id: decoded.userId },
      data: { name },
    });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: false });
  }
}

