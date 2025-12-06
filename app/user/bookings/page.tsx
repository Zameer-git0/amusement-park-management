'use client';

import { useEffect, useState } from 'react';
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

export default function UserBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [qrImages, setQrImages] = useState<Record<string, string>>({});
  const [fullQrModal, setFullQrModal] = useState<{ bookingId: string; qrImage: string } | null>(null);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/bookings');
      
      if (!response.ok) {
        throw new Error('Failed to fetch bookings');
      }

      const data = await response.json();
      setBookings(data);
      
      // Generate QR code images for all bookings
      await generateQRCodes(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const generateQRCodes = async (bookingsData: Booking[]) => {
    const qrImageMap: Record<string, string> = {};
    
    for (const booking of bookingsData) {
      if (booking.qrCode) {
        try {
          // If already a base64 image, use it directly
          if (booking.qrCode.startsWith('data:image')) {
            qrImageMap[booking.id] = booking.qrCode;
          } else {
            // Generate QR code image from text data
            const dataURL = await QRCode.toDataURL(booking.qrCode, {
              width: 200,
              margin: 2,
            });
            qrImageMap[booking.id] = dataURL;
          }
        } catch (err) {
          console.error(`Failed to generate QR code for booking ${booking.id}:`, err);
        }
      }
    }
    
    setQrImages(qrImageMap);
  };

  const openFullQr = (bookingId: string) => {
    const qrImage = qrImages[bookingId];
    if (qrImage) {
      setFullQrModal({ bookingId, qrImage });
    }
  };

  const closeFullQr = () => {
    setFullQrModal(null);
  };

  // Determine if booking is active or used
  const getBookingStatus = (booking: Booking): 'active' | 'used' => {
    if (booking.isUsed || booking.status === 'used') {
      return 'used';
    }
    return 'active';
  };

  if (loading) {
    return (
      <div>
        <h1 className="text-3xl font-bold mb-4">My Bookings</h1>
        <p className="text-gray-600">Loading bookings...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <h1 className="text-3xl font-bold mb-4">My Bookings</h1>
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      </div>
    );
  }

  return (
    <>
      <div>
        <h1 className="text-3xl font-bold mb-6">My Bookings</h1>

        {bookings.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <p className="text-gray-600">You have no bookings yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {bookings.map((booking) => {
              const bookingStatus = getBookingStatus(booking);

              return (
                <div
                  key={booking.id}
                  className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300"
                >
                  <div className="p-6">
                    {/* Ride Name - Big Text */}
                    <h2 className="text-2xl font-bold mb-4 text-gray-900">
                      {booking.ride.name}
                    </h2>

                    {/* Booking Details */}
                    <div className="space-y-2 mb-4">
                      <p className="text-gray-700">
                        <span className="font-semibold">Quantity:</span> {booking.quantity}
                      </p>
                      <p className="text-gray-700">
                        <span className="font-semibold">Total Price:</span>{' '}
                        {formatPrice(booking.totalPrice)}
                      </p>
                      <p className="text-gray-700">
                        <span className="font-semibold">Created:</span>{' '}
                        {new Date(booking.createdAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </p>
                    </div>

                    {/* Status Badge */}
                    <div className="mb-4">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${
                          bookingStatus === 'active'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {bookingStatus === 'active' ? 'Active' : 'Used'}
                      </span>
                    </div>

                    {/* QR Code Preview */}
                    {booking.qrCode && qrImages[booking.id] && (
                      <div className="mt-4 pt-4 border-t border-gray-200">
                        <h3 className="text-sm font-semibold mb-2 text-gray-700">
                          QR Code
                        </h3>
                        <div className="flex justify-center bg-gray-50 p-3 rounded-lg mb-3">
                          <img
                            src={qrImages[booking.id]}
                            alt="Booking QR Code"
                            className="w-32 h-32 object-contain"
                          />
                        </div>
                        <button
                          onClick={() => openFullQr(booking.id)}
                          className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors duration-200 font-medium"
                        >
                          View Full QR
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Full QR Code Modal */}
      {fullQrModal && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          onClick={closeFullQr}
        >
          <div
            className="bg-white rounded-lg shadow-xl max-w-md w-full p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-900">Full QR Code</h2>
              <button
                onClick={closeFullQr}
                className="text-gray-500 hover:text-gray-700 text-2xl font-bold"
              >
                ×
              </button>
            </div>
            <div className="flex justify-center bg-gray-50 p-4 rounded-lg mb-4">
              <img
                src={fullQrModal.qrImage}
                alt="Full Booking QR Code"
                className="w-full max-w-sm h-auto"
              />
            </div>
            <p className="text-sm text-gray-600 text-center mb-4">
              Show this QR code at the ride entrance
            </p>
            <button
              onClick={closeFullQr}
              className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded-lg transition-colors duration-200 font-medium"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
}

