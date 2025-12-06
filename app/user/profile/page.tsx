import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";

export default async function ProfilePage() {
  const token = cookies().get("token")?.value;

  if (!token)
    return <div className="p-10 text-red-500 text-xl">Unauthorized</div>;

  let user: any = null;

  try {
    const decoded: any = jwt.verify(token, process.env.JWT_SECRET!);

    user = await prisma.user.findUnique({
      where: { id: decoded.userId },
    });
  } catch (err) {
    return <div className="p-10 text-red-500 text-xl">Invalid Token</div>;
  }

  if (!user)
    return <div className="p-10 text-red-500 text-xl">User Not Found</div>;

  return (
    <div className="min-h-screen p-10 bg-gray-100">
      <h1 className="text-3xl font-bold mb-6">My Profile</h1>

      <div className="bg-white shadow p-6 rounded-lg space-y-3">
        <p><strong>Name:</strong> {user.name ?? "Not Set"}</p>
        <p><strong>Email:</strong> {user.email}</p>
        <p><strong>Joined:</strong> {new Date(user.createdAt).toLocaleString()}</p>
      </div>
    </div>
  );
}


