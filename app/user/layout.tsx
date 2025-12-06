"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

export default function UserLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  const handleLogout = () => {
    document.cookie = "token=; Max-Age=0; path=/;";
    router.push("/login");
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-100">

      <header className="bg-blue-600 text-white shadow-md">
        <nav className="max-w-6xl mx-auto flex justify-between items-center py-4 px-6">
          <h1 className="text-xl font-semibold">🎡 Amusement Park</h1>

          <div className="space-x-6 text-lg">
            <Link href="/user/dashboard" className="hover:underline">Home</Link>
            <Link href="/user/bookings" className="hover:underline">My Bookings</Link>
            <Link href="/user/profile" className="hover:underline">Profile</Link>
            <button
              onClick={handleLogout}
              className="bg-red-500 hover:bg-red-600 text-white px-4 py-1 rounded"
            >
              Logout
            </button>
          </div>
        </nav>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full px-6 py-8">
        {children}
      </main>

      <footer className="bg-gray-800 text-gray-300 py-4 text-center text-sm">
        © {new Date().getFullYear()} Amusement Park. All rights reserved.
      </footer>

    </div>
  );
}


