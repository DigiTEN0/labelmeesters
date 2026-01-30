# EnergyCheck (Labelmeesters)

## Overview
A Dutch energy label and housing assessment service application. Users can check their property address, select energy-related services (energy labels, WWS point calculations, NEN 2580 measurements), and request quotes. Business customers can submit dedicated inquiries. Administrators can view and manage all requests via a dashboard.

## Project Structure
- `client/` - React frontend with Vite
  - `src/pages/` - Page components (Wizard, BusinessForm, Login, Admin, Success)
  - `src/components/` - Reusable UI components
  - `src/hooks/` - Custom React hooks for data fetching
- `server/` - Express.js backend
  - `routes.ts` - API endpoints
  - `storage.ts` - Database operations
  - `db.ts` - Database connection
- `shared/` - Shared TypeScript schemas and types (Drizzle ORM)
- `attached_assets/` - Project assets

## Tech Stack
- **Frontend**: React 18, Vite, TailwindCSS, Radix UI, Wouter (routing)
- **Backend**: Express 5, TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Build**: TSX, esbuild

## Commands
- `npm run dev` - Start development server (port 5000)
- `npm run build` - Build for production
- `npm run start` - Run production server
- `npm run db:push` - Push database schema changes

## Database Tables
- `requests` - Consumer service requests with address, services, contact info
- `business_requests` - Business customer inquiries
- `admin_users` - Admin login accounts

## Features
- **Consumer Flow**: Address lookup, service selection, quote calculation, contact form
- **Business Form**: Dedicated form for business customers
- **Admin Dashboard**: View and manage all requests with status updates
- **Authentication**: Session-based admin login

## Admin Access
- URL: `/login` or click "Admin" button in header
- Email: info@labelmeesters.nl
- Password: labelmeesters123!

## API Endpoints
- `GET /api/address-lookup` - Dutch address lookup via PDOK
- `POST /api/requests` - Create consumer request
- `POST /api/business-requests` - Create business request
- `POST /api/auth/login` - Admin login
- `POST /api/auth/logout` - Admin logout
- `GET /api/auth/me` - Check authentication
- `GET /api/admin/requests` - List all consumer requests (auth required)
- `GET /api/admin/business-requests` - List all business requests (auth required)
- `PATCH /api/admin/requests/:id/status` - Update request status (auth required)
- `PATCH /api/admin/business-requests/:id/status` - Update business request status (auth required)

## Recent Changes
- 2026-01-30: Added business customer form with all required fields
- 2026-01-30: Added admin authentication system
- 2026-01-30: Added admin dashboard to view and manage all requests
- 2026-01-30: Added login button to homepage header
- 2026-01-30: Initial import and Replit setup
