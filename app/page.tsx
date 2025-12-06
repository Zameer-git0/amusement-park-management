'use client';

import { useEffect, useState } from 'react';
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

// Helper function to truncate description
const truncateDescription = (text: string, maxLength: number = 100): string => {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trim() + '...';
};

export default function Home() {
  const [featuredRides, setFeaturedRides] = useState<Ride[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFeaturedRides();
  }, []);

  const fetchFeaturedRides = async () => {
    try {
      const response = await fetch('/api/rides');
      if (response.ok) {
        const rides = await response.json();
        // Get first 6 rides as featured
        setFeaturedRides(rides.slice(0, 6));
      }
    } catch (err) {
      console.error('Failed to fetch rides:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-blue-600 to-blue-800 text-white">
        <div className="max-w-7xl mx-auto px-4 py-24 sm:py-32">
          <div className="text-center">
            <h1 className="text-5xl sm:text-6xl font-bold mb-6">
              Welcome to FunLand Amusement Park
            </h1>
            <p className="text-xl sm:text-2xl mb-8 text-blue-100">
              Unforgettable rides, thrills, and family fun!
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/user/dashboard"
                className="px-8 py-3 bg-white text-blue-600 rounded-lg hover:bg-gray-100 transition-colors font-semibold text-lg shadow-lg"
              >
                Explore Rides
              </Link>
              <Link
                href="/user/dashboard"
                className="px-8 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-400 transition-colors font-semibold text-lg shadow-lg border-2 border-white"
              >
                Book Tickets
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Rides Section */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">Featured Rides</h2>
          <p className="text-gray-600 text-lg">Experience the most exciting attractions</p>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-600">Loading rides...</p>
          </div>
        ) : featuredRides.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600">No rides available at the moment.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {featuredRides.map((ride) => (
                <div
                  key={ride.id}
                  className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300"
                >
                  {/* Image */}
                  <div className="w-full h-48 bg-gray-200 flex items-center justify-center overflow-hidden">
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
                          className="w-16 h-16 text-gray-400"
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

                  {/* Content */}
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-2">{ride.name}</h3>
                    <p className="text-gray-600 text-sm mb-4 min-h-[3rem]">
                      {truncateDescription(ride.description)}
                    </p>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-lg font-semibold text-gray-900">
                        {formatPrice(ride.price)}
                      </span>
                    </div>
                    <Link
                      href={`/user/rides/${ride.id}`}
                      className="block w-full text-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                    >
                      View Ride
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            <div className="text-center">
              <Link
                href="/user/dashboard"
                className="inline-block px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold text-lg shadow-md"
              >
                View All Rides
              </Link>
            </div>
          </>
        )}
      </section>

      {/* Why Choose Us Section */}
      <section className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Why Choose Us</h2>
            <p className="text-gray-600 text-lg">Experience the best in amusement park entertainment</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Feature Card 1 */}
            <div className="bg-gray-50 rounded-lg p-6 text-center hover:shadow-md transition-shadow">
              <div className="text-5xl mb-4">🎢</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Thrilling Adventures</h3>
              <p className="text-gray-600">
                Experience heart-pounding excitement with our world-class rides and attractions.
              </p>
            </div>

            {/* Feature Card 2 */}
            <div className="bg-gray-50 rounded-lg p-6 text-center hover:shadow-md transition-shadow">
              <div className="text-5xl mb-4">🛡</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">100% Safety Guaranteed</h3>
              <p className="text-gray-600">
                Your safety is our top priority with regular inspections and certified operators.
              </p>
            </div>

            {/* Feature Card 3 */}
            <div className="bg-gray-50 rounded-lg p-6 text-center hover:shadow-md transition-shadow">
              <div className="text-5xl mb-4">💳</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Fast & Easy Booking</h3>
              <p className="text-gray-600">
                Book your tickets in minutes with our simple and secure online booking system.
              </p>
            </div>

            {/* Feature Card 4 */}
            <div className="bg-gray-50 rounded-lg p-6 text-center hover:shadow-md transition-shadow">
              <div className="text-5xl mb-4">📱</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">QR-Based Ticket System</h3>
              <p className="text-gray-600">
                Digital tickets with QR codes for quick and contactless entry to all rides.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="bg-gray-100 py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">What Our Visitors Say</h2>
            <p className="text-gray-600 text-lg">Hear from our happy customers</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Testimonial 1 */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="mb-4">
                <div className="flex text-yellow-400 mb-2">
                  {'★★★★★'.split('').map((star, i) => (
                    <span key={i}>{star}</span>
                  ))}
                </div>
              </div>
              <p className="text-gray-700 mb-4 italic">
                "Amazing experience! The rides were thrilling and the booking process was so easy. 
                We'll definitely come back!"
              </p>
              <p className="font-semibold text-gray-900">— Sarah Johnson</p>
            </div>

            {/* Testimonial 2 */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="mb-4">
                <div className="flex text-yellow-400 mb-2">
                  {'★★★★★'.split('').map((star, i) => (
                    <span key={i}>{star}</span>
                  ))}
                </div>
              </div>
              <p className="text-gray-700 mb-4 italic">
                "Perfect family day out! The kids loved every moment. The QR ticket system made 
                everything so convenient."
              </p>
              <p className="font-semibold text-gray-900">— Michael Chen</p>
            </div>

            {/* Testimonial 3 */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="mb-4">
                <div className="flex text-yellow-400 mb-2">
                  {'★★★★★'.split('').map((star, i) => (
                    <span key={i}>{star}</span>
                  ))}
                </div>
              </div>
              <p className="text-gray-700 mb-4 italic">
                "Best amusement park in the area! Great rides, friendly staff, and the online 
                booking saved us so much time."
              </p>
              <p className="font-semibold text-gray-900">— Priya Sharma</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-800 text-gray-300 py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            {/* About Us */}
            <div>
              <h3 className="text-white font-semibold text-lg mb-4">About Us</h3>
              <p className="text-gray-400">
                FunLand Amusement Park offers the best in family entertainment with thrilling rides, 
                exciting attractions, and unforgettable memories for visitors of all ages.
              </p>
            </div>

            {/* Contact Information */}
            <div>
              <h3 className="text-white font-semibold text-lg mb-4">Contact Us</h3>
              <div className="space-y-2 text-gray-400">
                <p>📍 123 Amusement Park Road</p>
                <p>City, State 12345</p>
                <p>📞 +1 (555) 123-4567</p>
                <p>✉️ info@funlandpark.com</p>
              </div>
            </div>

            {/* Social Media */}
            <div>
              <h3 className="text-white font-semibold text-lg mb-4">Follow Us</h3>
              <div className="flex gap-4">
                <a
                  href="#"
                  className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center hover:bg-blue-600 transition-colors"
                  aria-label="Facebook"
                >
                  <span className="text-lg">📘</span>
                </a>
                <a
                  href="#"
                  className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center hover:bg-blue-600 transition-colors"
                  aria-label="Twitter"
                >
                  <span className="text-lg">🐦</span>
                </a>
                <a
                  href="#"
                  className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center hover:bg-blue-600 transition-colors"
                  aria-label="Instagram"
                >
                  <span className="text-lg">📷</span>
                </a>
                <a
                  href="#"
                  className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center hover:bg-blue-600 transition-colors"
                  aria-label="YouTube"
                >
                  <span className="text-lg">▶️</span>
                </a>
              </div>
            </div>
          </div>

          {/* Copyright */}
          <div className="border-t border-gray-700 pt-8 text-center text-gray-400">
            <p>© {new Date().getFullYear()} FunLand Amusement Park. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
