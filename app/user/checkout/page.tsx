'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';

interface Ride {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string | null;
  createdAt: string;
}

// Helper function to format price in INR
const formatPrice = (price: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(price);
};

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rideId = searchParams.get('rideId');
  const qtyParam = searchParams.get('qty');

  const [ride, setRide] = useState<Ride | null>(null);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    // Validate query parameters
    if (!rideId || !qtyParam) {
      setError('Invalid checkout request.');
      setLoading(false);
      return;
    }

    const qty = parseInt(qtyParam, 10);
    if (isNaN(qty) || qty < 1) {
      setError('Invalid quantity.');
      setLoading(false);
      return;
    }

    setQuantity(qty);
    fetchRide(rideId);
  }, [rideId, qtyParam]);

  const fetchRide = async (id: string) => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`/api/rides/${id}`);

      if (!response.ok) {
        if (response.status === 404) {
          setError('Ride not found.');
        } else {
          throw new Error('Failed to fetch ride');
        }
        setLoading(false);
        return;
      }

      const data = await response.json();
      setRide(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load ride details');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmBooking = async () => {
    if (!rideId || !quantity) return;
    
    setBookingLoading(true);
    try {
      const response = await fetch("/api/bookings/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rideId,
          quantity,
        }),
      });

      const data = await response.json();

      if (data.success) {
        router.push(`/user/booking-success?bookingId=${data.bookingId}`);
      } else {
        alert(data.message || "Booking failed");
      }
    } catch (err) {
      alert("Error while booking");
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <p className="text-gray-600">Loading checkout details...</p>
        </div>
      </div>
    );
  }

  if (error || !ride) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Checkout Error</h1>
          <p className="text-gray-600 mb-6">
            {error || 'Unable to load checkout details.'}
          </p>
          <Link
            href="/user/dashboard"
            className="inline-block px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const subtotal = ride.price * quantity;
  const taxRate = 0.05; // 5% tax
  const taxes = subtotal * taxRate;
  const finalTotal = subtotal + taxes;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      {/* Back Link */}
      <Link
        href={`/user/rides/${ride.id}`}
        className="inline-block text-blue-600 hover:text-blue-700 mb-6"
      >
        ← Back to Ride Details
      </Link>

      {/* Checkout Card */}
      <div className="bg-white rounded-lg shadow-md p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Checkout</h1>

        {/* Order Summary */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Order Summary</h2>

          <div className="space-y-4">
            {/* Ride Name */}
            <div className="flex justify-between items-start pb-4 border-b border-gray-200">
              <div>
                <p className="font-semibold text-gray-900">{ride.name}</p>
                <p className="text-sm text-gray-600 mt-1">{ride.description.substring(0, 100)}...</p>
              </div>
            </div>

            {/* Price */}
            <div className="flex justify-between text-gray-700">
              <span>Price per ticket:</span>
              <span className="font-medium">{formatPrice(ride.price)}</span>
            </div>

            {/* Quantity */}
            <div className="flex justify-between text-gray-700">
              <span>Quantity:</span>
              <span className="font-medium">{quantity}</span>
            </div>

            {/* Subtotal */}
            <div className="flex justify-between text-gray-700 pt-4 border-t border-gray-200">
              <span className="font-medium">Subtotal:</span>
              <span className="font-medium">{formatPrice(subtotal)}</span>
            </div>

            {/* Taxes */}
            <div className="flex justify-between text-gray-700">
              <span>Taxes (5%):</span>
              <span className="font-medium">{formatPrice(taxes)}</span>
            </div>

            {/* Final Total */}
            <div className="flex justify-between text-lg font-bold text-gray-900 pt-4 border-t-2 border-gray-300">
              <span>Total:</span>
              <span>{formatPrice(finalTotal)}</span>
            </div>
          </div>
        </div>

        {/* Confirm Booking Button */}
        <button
          onClick={handleConfirmBooking}
          className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors shadow-md hover:shadow-lg disabled:bg-blue-400 disabled:cursor-not-allowed"
          disabled={bookingLoading}
        >
          {bookingLoading ? "Processing..." : "Confirm Booking"}
        </button>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    }>
      <CheckoutContent />
    </Suspense>
  );
}

