'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import QRCode from 'qrcode';

interface Booking {
  id: string;
  rideId: string;
  quantity: number;
  totalPrice: number;
  date: string;
  status: string;
  qrCode: string;
  isUsed: boolean;
  verifiedAt: string | null;
  createdAt: string;
  ride: {
    id: string;
    name: string;
    description: string;
    price: number;
    image: string | null;
  };
}

// Helper function to format price in INR
const formatPrice = (price: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(price);
};

function BookingSuccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const bookingId = searchParams.get('bookingId');

  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [qrImage, setQrImage] = useState<string | null>(null);

  useEffect(() => {
    if (!bookingId) {
      setError('Booking ID is required');
      setLoading(false);
      return;
    }

    fetchBooking(bookingId);
  }, [bookingId]);

  useEffect(() => {
    if (booking && booking.qrCode) {
      generateQRCode();
    }
  }, [booking]);

  const fetchBooking = async (id: string) => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`/api/bookings/get-one?bookingId=${id}`);

      if (!response.ok) {
        if (response.status === 404) {
          setError('Booking not found');
        } else if (response.status === 403) {
          setError('You do not have access to this booking');
        } else {
          throw new Error('Failed to fetch booking');
        }
        setLoading(false);
        return;
      }

      const data = await response.json();
      setBooking(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load booking details');
    } finally {
      setLoading(false);
    }
  };

  const generateQRCode = async () => {
    if (!booking || !booking.qrCode) return;

    try {
      // If qrCode is already a base64 image, use it directly
      if (booking.qrCode.startsWith('data:image')) {
        setQrImage(booking.qrCode);
      } else {
        // Generate QR code image from text data
        const dataURL = await QRCode.toDataURL(booking.qrCode, {
          width: 200,
          margin: 2,
        });
        setQrImage(dataURL);
      }
    } catch (err) {
      console.error('Failed to generate QR code:', err);
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <p className="text-gray-600">Loading booking details...</p>
        </div>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Error</h1>
          <p className="text-gray-600 mb-6">
            {error || 'Unable to load booking details.'}
          </p>
          <Link
            href="/user/bookings"
            className="inline-block px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            View My Bookings
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      {/* Success Header */}
      <div className="bg-white rounded-lg shadow-md p-8 mb-6 text-center">
        <div className="mb-4">
          <svg
            className="w-16 h-16 mx-auto text-green-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Booking Successful!</h1>
        <p className="text-gray-600">Your booking has been confirmed</p>
      </div>

      {/* Booking Details */}
      <div className="bg-white rounded-lg shadow-md p-8 mb-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Booking Details</h2>

        <div className="space-y-3">
          <div className="flex justify-between">
            <span className="text-gray-700">Ride Name:</span>
            <span className="font-medium text-gray-900">{booking.ride.name}</span>
          </div>

          <div className="flex justify-between">
            <span className="text-gray-700">Quantity:</span>
            <span className="font-medium text-gray-900">{booking.quantity}</span>
          </div>

          <div className="flex justify-between">
            <span className="text-gray-700">Total Price:</span>
            <span className="font-medium text-gray-900">{formatPrice(booking.totalPrice)}</span>
          </div>

          <div className="flex justify-between">
            <span className="text-gray-700">Created Date:</span>
            <span className="font-medium text-gray-900">
              {new Date(booking.createdAt).toLocaleString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          </div>
        </div>
      </div>

      {/* QR Code */}
      {qrImage && (
        <div className="bg-white rounded-lg shadow-md p-8 mb-6 text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Your Ticket QR Code</h2>
          <div className="flex justify-center bg-gray-50 p-4 rounded-lg">
            <img
              src={qrImage}
              alt="Booking QR Code"
              className="w-48 h-48 object-contain"
            />
          </div>
          <p className="text-sm text-gray-600 mt-4">
            Show this QR code at the ride entrance
          </p>
        </div>
      )}

      {/* Action Button */}
      <div className="text-center">
        <Link
          href="/user/bookings"
          className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
        >
          View My Bookings
        </Link>
      </div>
    </div>
  );
}

export default function BookingSuccessPage() {
  return (
    <Suspense fallback={
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    }>
      <BookingSuccessContent />
    </Suspense>
  );
}


