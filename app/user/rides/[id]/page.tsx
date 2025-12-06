'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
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

export default function RideDetailPage() {
  const params = useParams();
  const router = useRouter();
  const rideId = params.id as string;

  const [ride, setRide] = useState<Ride | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    fetchRide();
  }, [rideId]);

  const fetchRide = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`/api/rides/${rideId}`);

      if (!response.ok) {
        if (response.status === 404) {
          setError('Ride not found');
        } else {
          throw new Error('Failed to fetch ride');
        }
        setLoading(false);
        return;
      }

      const data = await response.json();
      setRide(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load ride');
    } finally {
      setLoading(false);
    }
  };

  const handleDecreaseQuantity = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  };

  const handleIncreaseQuantity = () => {
    setQuantity(quantity + 1);
  };

  const handleBookNow = () => {
    if (!ride) return;
    router.push(`/user/checkout?rideId=${ride.id}&qty=${quantity}`);
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="text-center">
          <p className="text-gray-600">Loading ride details...</p>
        </div>
      </div>
    );
  }

  if (error || !ride) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Ride not found</h1>
          <p className="text-gray-600 mb-6">
            {error || 'The ride you are looking for does not exist.'}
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

  const totalPrice = ride.price * quantity;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {/* Back Link */}
      <Link
        href="/user/dashboard"
        className="inline-block text-blue-600 hover:text-blue-700 mb-6"
      >
        ← Back to Dashboard
      </Link>

      {/* Ride Image */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden mb-6">
        <div className="w-full h-96 bg-gray-200 flex items-center justify-center overflow-hidden">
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

      {/* Ride Details */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        {/* Ride Name */}
        <h1 className="text-4xl font-bold text-gray-900 mb-4">{ride.name}</h1>

        {/* Price */}
        <div className="mb-6">
          <span className="text-3xl font-semibold text-gray-900">
            {formatPrice(ride.price)}
          </span>
          <span className="text-gray-600 ml-2">per ticket</span>
        </div>

        {/* Description */}
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-3">Description</h2>
          <p className="text-gray-700 leading-relaxed whitespace-pre-line">
            {ride.description}
          </p>
        </div>

        {/* Created Date (Optional) */}
        <div className="mb-6 text-sm text-gray-500">
          <p>
            Added: {new Date(ride.createdAt).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </p>
        </div>

        {/* Quantity Selector */}
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Select Quantity</h2>
          <div className="flex items-center gap-4">
            <button
              onClick={handleDecreaseQuantity}
              disabled={quantity <= 1}
              className="w-12 h-12 bg-gray-200 hover:bg-gray-300 disabled:bg-gray-100 disabled:cursor-not-allowed text-gray-700 font-bold text-xl rounded-lg transition-colors flex items-center justify-center"
              aria-label="Decrease quantity"
            >
              –
            </button>
            <div className="w-20 text-center">
              <span className="text-2xl font-semibold text-gray-900">{quantity}</span>
            </div>
            <button
              onClick={handleIncreaseQuantity}
              className="w-12 h-12 bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold text-xl rounded-lg transition-colors flex items-center justify-center"
              aria-label="Increase quantity"
            >
              +
            </button>
          </div>
        </div>

        {/* Total Price */}
        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <div className="flex justify-between items-center">
            <span className="text-lg font-medium text-gray-700">Total Price:</span>
            <span className="text-2xl font-bold text-gray-900">
              {formatPrice(totalPrice)}
            </span>
          </div>
        </div>

        {/* Book Now Button */}
        <button
          onClick={handleBookNow}
          className="w-full py-4 bg-blue-600 text-white text-lg font-semibold rounded-lg hover:bg-blue-700 transition-colors shadow-md hover:shadow-lg"
        >
          Book Now
        </button>
      </div>
    </div>
  );
}


