'use client';

import { useState, useEffect, Suspense } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import QRCode from 'qrcode';

interface Booking {
  id: string;
  quantity: number;
  totalPrice: number;
  qrCode: string;
  ride: {
    name: string;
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
  const params = useParams();
  const bookingId = params.id as string;

  const [booking, setBooking] = useState<Booking | null>(null);
  const [qrDataURL, setQrDataURL] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchBooking();
  }, [bookingId]);

  const fetchBooking = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/bookings');
      
      if (!response.ok) {
        throw new Error('Failed to fetch booking');
      }

      const bookings = await response.json();
      const foundBooking = bookings.find((b: Booking) => b.id === bookingId);

      if (!foundBooking) {
        setError('Booking not found');
        return;
      }

      setBooking(foundBooking);
    } catch (err: any) {
      setError(err.message || 'Failed to load booking');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const generateQRCode = async () => {
      if (!booking?.qrCode) return;

      try {
        // If already a base64 image, use it directly
        if (booking.qrCode.startsWith('data:image')) {
          setQrDataURL(booking.qrCode);
        } else {
          // Generate QR code image from text data
          const dataURL = await QRCode.toDataURL(booking.qrCode, {
            width: 300,
            margin: 2,
          });
          setQrDataURL(dataURL);
        }
      } catch (err) {
        console.error('QR code generation error:', err);
      }
    };

    generateQRCode();
  }, [booking]);


  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 p-8">
        <div className="max-w-2xl mx-auto">
          <p className="text-gray-600">Loading booking details...</p>
        </div>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="min-h-screen bg-gray-100 p-8">
        <div className="max-w-2xl mx-auto">
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            {error || 'Booking not found'}
          </div>
          <Link
            href="/user/bookings"
            className="mt-4 inline-block text-blue-600 hover:text-blue-700"
          >
            View All Bookings
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <div className="mb-6">
            <svg
              className="w-16 h-16 text-green-500 mx-auto mb-4"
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
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Booking Confirmed!</h1>
            <p className="text-gray-600">Your booking has been successfully created.</p>
          </div>

          <div className="border-t border-b py-6 my-6 space-y-4">
            <div className="flex justify-between">
              <span className="text-gray-600">Booking ID:</span>
              <span className="font-semibold">{booking.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Ride:</span>
              <span className="font-semibold">{booking.ride.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Number of Tickets:</span>
              <span className="font-semibold">{booking.quantity}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Total Price:</span>
              <span className="font-semibold text-blue-600">
                {formatPrice(booking.totalPrice)}
              </span>
            </div>
          </div>

          {qrDataURL && (
            <div className="mb-6">
              <h2 className="text-lg font-semibold mb-4">Your QR Code</h2>
              <div className="flex justify-center bg-gray-50 p-4 rounded-lg">
                <img
                  src={qrDataURL}
                  alt="Booking QR Code"
                  className="max-w-full h-auto"
                />
              </div>
              <p className="text-sm text-gray-500 mt-2">
                Show this QR code at the ride entrance
              </p>
            </div>
          )}

          <Link
            href="/user/bookings"
            className="inline-block bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 transition-colors"
          >
            View All Bookings
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function BookingSuccessPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-100 p-8">
        <div className="max-w-2xl mx-auto">
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    }>
      <BookingSuccessContent />
    </Suspense>
  );
}

