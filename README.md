# Amusement Park Booking System

A full-stack amusement park ticket booking and management system built with Next.js 15, React, TailwindCSS, Prisma ORM, and MySQL.

## Features

- User authentication (signup/login)
- Role-based access control (admin/user)
- Ride management
- Ticket booking system
- Protected routes with middleware

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: TailwindCSS
- **Database**: MySQL
- **ORM**: Prisma
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcrypt

## Project Structure

```
/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   └── signup/
│   ├── admin/
│   │   └── dashboard/
│   ├── user/
│   │   └── dashboard/
│   ├── api/
│   │   ├── auth/
│   │   ├── rides/
│   │   ├── book/
│   │   └── admin/
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
├── components/
├── lib/
│   ├── prisma.ts
│   ├── auth.ts
│   └── middleware.ts
├── prisma/
│   └── schema.prisma
├── middleware.ts
└── package.json
```

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the root directory:

```env
DATABASE_URL="mysql://user:password@localhost:3306/amusement_park"
JWT_SECRET="your-secret-key-change-this-in-production"
```

### 3. Set Up Database

1. Create a MySQL database named `amusement_park`
2. Generate Prisma Client:
   ```bash
   npm run prisma:generate
   ```
3. Run migrations:
   ```bash
   npm run prisma:migrate
   ```

### 4. Run Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## API Routes

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login

### Public
- `GET /api/rides` - Get all rides

### Protected (User)
- `POST /api/book` - Create a booking

### Protected (Admin)
- `POST /api/admin/ride` - Create a ride
- `PUT /api/admin/ride/:id` - Update a ride
- `DELETE /api/admin/ride/:id` - Delete a ride

## Database Schema

### User
- `id` (String, Primary Key)
- `name` (String)
- `email` (String, Unique)
- `password` (String, Hashed)
- `role` (String, Default: "user")
- `createdAt` (DateTime)

### Ride
- `id` (String, Primary Key)
- `name` (String)
- `description` (String)
- `price` (Float)
- `image` (String, Optional)
- `createdAt` (DateTime)

### Booking
- `id` (String, Primary Key)
- `userId` (String, Foreign Key)
- `rideId` (String, Foreign Key)
- `quantity` (Int)
- `totalPrice` (Float)
- `date` (DateTime)
- `status` (String, Default: "pending")
- `createdAt` (DateTime)

## Route Protection

- `/user/*` - Requires authentication
- `/admin/*` - Requires admin role

Middleware automatically redirects unauthorized users to the login page.

## Next Steps

1. Implement UI components for authentication forms
2. Build ride listing and booking interfaces
3. Create admin dashboard for ride management
4. Add booking history and management features
5. Implement payment integration (if needed)

