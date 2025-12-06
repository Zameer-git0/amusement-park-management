import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Amusement Park Booking System",
  description: "Book tickets for your favorite amusement park rides",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

