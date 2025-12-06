'use client';

import { useState } from 'react';
import dynamic from "next/dynamic";

// Import @yudiel/react-qr-scanner dynamically (required for Next.js)
const QrScanner = dynamic(
  () => import("@yudiel/react-qr-scanner").then((m) => m.Scanner),
  { ssr: false }
);

interface VerificationResult {
  success: boolean;
  message: string;
  booking?: {
    id: string;
    ride: string;
    user: string;
    quantity?: number;
    date?: string;
    verifiedAt?: string;
    status?: string;
  };
}

export default function VerifyTicketPage() {
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);

  const handleScan = async (data: string | null) => {
    if (!data || isVerifying) return;

    setIsVerifying(true);
    setResult(null);
    setError(null);
    setIsScanning(false); // Stop camera after detection

    try {
      const response = await fetch('/api/admin/verify-ticket', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ qrCode: data }),
      });

      const responseData = await response.json();
      setResult(responseData);
    } catch (err) {
      console.error('Verification error:', err);
      setError('Failed to verify ticket. Please try again.');
      setResult({
        success: false,
        message: 'Failed to verify ticket. Please try again.',
      });
    } finally {
      setIsVerifying(false);
    }
  };

  const handleError = (err: Error) => {
    console.error('QR Scanner error:', err);
    setError('Camera error: ' + err.message);
  };

  const getResultColor = () => {
    if (!result) return '';
    return result.success
      ? 'bg-green-100 border-green-400 text-green-700'
      : 'bg-red-100 border-red-400 text-red-700';
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Verify Ticket</h1>

        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="mb-4">
            {!isScanning ? (
              <button
                onClick={() => setIsScanning(true)}
                className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Start Camera Scanner
              </button>
            ) : (
              <button
                onClick={() => setIsScanning(false)}
                className="w-full px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 mb-4"
              >
                Stop Scanner
              </button>
            )}
          </div>

          {/* QR SCANNER */}
          {isScanning && (
            <div className="w-full max-w-md mx-auto">
              <QrScanner
                onScan={(detectedCodes) => {
                  if (detectedCodes && detectedCodes.length > 0) {
                    handleScan(detectedCodes[0].rawValue);
                  }
                }}
                onError={(error) => {
                  console.error(error);
                  handleError(error instanceof Error ? error : new Error(String(error)));
                }}
                constraints={{ facingMode: "environment" }}
                styles={{ container: { width: "100%" } }}
              />
            </div>
          )}

          {/* ERROR MESSAGE */}
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mt-4">
              {error}
            </div>
          )}
        </div>

        {/* LOADING MESSAGE */}
        {isVerifying && (
          <div className="bg-blue-100 border border-blue-400 text-blue-700 px-4 py-3 rounded mb-4">
            Verifying ticket...
          </div>
        )}

        {/* RESULT BOX */}
        {result && (
          <div className={`border px-4 py-3 rounded ${getResultColor()}`}>
            <h2 className="font-bold text-lg mb-2">
              {result.success ? '✓ Ticket Verified' : '✗ Verification Failed'}
            </h2>
            <p className="mb-2">{result.message}</p>

            {result.booking && (
              <div className="mt-3 pt-3 border-t border-current/20">
                <p><strong>Booking ID:</strong> {result.booking.id}</p>
                <p><strong>Ride:</strong> {result.booking.ride}</p>
                <p><strong>User:</strong> {result.booking.user}</p>
                {result.booking.quantity && (
                  <p><strong>Quantity:</strong> {result.booking.quantity}</p>
                )}
                {result.booking.date && (
                  <p><strong>Date:</strong> {new Date(result.booking.date).toLocaleString()}</p>
                )}
                {result.booking.verifiedAt && (
                  <p><strong>Verified At:</strong> {new Date(result.booking.verifiedAt).toLocaleString()}</p>
                )}
                {result.booking.status && (
                  <p><strong>Status:</strong> {result.booking.status}</p>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
