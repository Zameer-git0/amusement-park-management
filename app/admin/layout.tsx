"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = () => {
    document.cookie = "token=; Max-Age=0; path=/;";
    router.push("/login");
  };

  const isActive = (path: string) => {
    return pathname === path || pathname?.startsWith(path + "/");
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-100">
      <header className="bg-gray-800 text-white shadow-md">
        <nav className="max-w-7xl mx-auto flex justify-between items-center py-4 px-6">
          <h1 className="text-xl font-semibold">🎡 Admin Panel</h1>

          <div className="space-x-6 text-lg">
            <Link
              href="/admin/dashboard"
              className={`hover:underline ${
                isActive("/admin/dashboard") ? "font-bold underline" : ""
              }`}
            >
              Dashboard
            </Link>
            <Link
              href="/admin/bookings"
              className={`hover:underline ${
                isActive("/admin/bookings") ? "font-bold underline" : ""
              }`}
            >
              Bookings
            </Link>
            <Link
              href="/admin/verify-ticket"
              className={`hover:underline ${
                isActive("/admin/verify-ticket") ? "font-bold underline" : ""
              }`}
            >
              Verify Ticket
            </Link>
            <button
              onClick={handleLogout}
              className="bg-red-500 hover:bg-red-600 text-white px-4 py-1 rounded"
            >
              Logout
            </button>
          </div>
        </nav>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-8">
        {children}
      </main>

      <footer className="bg-gray-800 text-gray-300 py-4 text-center text-sm">
        © {new Date().getFullYear()} Amusement Park Admin. All rights reserved.
      </footer>
    </div>
  );
}


