"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CompleteProfilePage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  const saveName = async (e: any) => {
    e.preventDefault();
    setLoading(true);

    const res = await fetch("/api/user/update-profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });

    const data = await res.json();
    if (data.success) router.push("/user/dashboard");
    else alert("Failed to save name");

    setLoading(false);
  };

  return (
    <div className="min-h-screen p-10 bg-gray-100">
      <h1 className="text-3xl font-bold mb-6">Complete Your Profile</h1>

      <form onSubmit={saveName} className="bg-white p-6 rounded-lg shadow max-w-md">
        <label className="block mb-2 font-medium">Your Full Name</label>

        <input
          required
          value={name}
          className="w-full border p-2 rounded mb-4"
          placeholder="Enter your name"
          onChange={(e) => setName(e.target.value)}
        />

        <button className="w-full p-3 bg-blue-600 text-white rounded">
          {loading ? "Saving..." : "Save Name"}
        </button>
      </form>
    </div>
  );
}

