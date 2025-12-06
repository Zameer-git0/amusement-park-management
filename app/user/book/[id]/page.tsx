'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';

interface Ride {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string | null;
}

// Helper function to format price in INR
const formatPrice = (price: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(price);
};

function BookRideForm() {
  const router = useRouter();
  const params = useParams();
  const rideId = params.id as string;

  const [ride, setRide] = useState<Ride | null>(null);
  const [tickets, setTickets] = useState<number | string>(1);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchRide();
  }, [rideId]);

  const fetchRide = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/rides');
      
      if (!response.ok) {
        throw new Error('Failed to fetch ride');
      }

      const rides = await response.json();
      const foundRide = rides.find((r: Ride) => r.id === rideId);

      if (!foundRide) {
        setError('Ride not found');
        return;
      }

      setRide(foundRide);
    } catch (err: any) {
      setError(err.message || 'Failed to load ride');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (!ride) return;

    const ticketCount = Number(tickets);
    if (isNaN(ticketCount) || ticketCount < 1) {
      setError('Number of tickets must be at least 1');
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch('/api/user/book', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          rideId: ride.id,
          tickets: Number(tickets),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Failed to create booking');
        setSubmitting(false);
        return;
      }

      // Success - redirect to success page
      router.push(`/user/book/success/${data.id}`);
    } catch (err) {
      console.error('Booking error:', err);
      setError('An error occurred. Please try again.');
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 p-8">
        <div className="max-w-4xl mx-auto">
          <p className="text-gray-600">Loading ride details...</p>
        </div>
      </div>
    );
  }

  if (error && !ride) {
    return (
      <div className="min-h-screen bg-gray-100 p-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
          <Link
            href="/user/dashboard"
            className="mt-4 inline-block text-blue-600 hover:text-blue-700"
          >
            ← Back to Rides
          </Link>
        </div>
      </div>
    );
  }

  if (!ride) return null;

  const totalPrice = ride.price * (Number(tickets) || 0);

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        <Link
          href="/user/dashboard"
          className="text-blue-600 hover:text-blue-700 mb-4 inline-block"
        >
          ← Back to Rides
        </Link>

        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="md:flex">
            {/* Ride Image */}
            <div className="md:w-1/2">
              <div className="w-full h-64 md:h-full bg-gray-200 flex items-center justify-center">
                {ride.image ? (
                  <img
                    src={ride.image}
                    alt={ride.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                      target.parentElement!.classList.add('bg-gray-300');
                    }}
                  />
                ) : (
                  <div className="w-full h-full bg-gray-300 flex items-center justify-center">
                    <svg
                      className="w-24 h-24 text-gray-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                  </div>
                )}
              </div>
            </div>

            {/* Ride Details and Booking Form */}
            <div className="md:w-1/2 p-6">
              <h1 className="text-3xl font-bold mb-2">{ride.name}</h1>
              <p className="text-2xl font-semibold text-blue-600 mb-4">
                {formatPrice(ride.price)}
              </p>
              <p className="text-gray-600 mb-6">{ride.description}</p>

              {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="quantity" className="block text-sm font-medium text-gray-700 mb-2">
                    Number of Tickets
                  </label>
                  <input
                    type="number"
                    id="quantity"
                    min="1"
                    value={tickets === "" ? "" : tickets}
                    onChange={(e) => {
                      const val = e.target.value;
                      // Allow deleting the number (empty string)
                      if (val === "") {
                        setTickets("");
                      } else {
                        setTickets(Number(val));
                      }
                    }}
                    className="border rounded px-3 py-2 w-full"
                    required
                  />
                </div>

                <div className="border-t pt-4">
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-lg font-medium text-gray-700">Total Price:</span>
                    <span className="text-2xl font-bold text-blue-600">
                      {formatPrice(totalPrice)}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-blue-400 disabled:cursor-not-allowed transition-colors"
                >
                  {submitting ? 'Processing...' : 'Confirm Booking'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BookRidePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-100 p-8">
        <div className="max-w-4xl mx-auto">
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    }>
      <BookRideForm />
    </Suspense>
  );
}

