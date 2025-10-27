# Car Showroom Management System

## Overview
A comprehensive car showroom management application built with React, TypeScript, Express, and PostgreSQL. This system helps manage car inventory, customers, sales, purchases, payments, and expenses for auto dealerships.

## Current State
- **Status**: Fully functional and running
- **Last Updated**: October 27, 2025
- **Environment**: Production-ready on Replit

## Tech Stack
- **Frontend**: React 18 + Vite + TypeScript + Tailwind CSS + shadcn/ui
- **Backend**: Express + TypeScript
- **Database**: PostgreSQL with Drizzle ORM (Neon serverless)
- **UI Components**: Radix UI primitives with custom styling
- **State Management**: TanStack Query (React Query)
- **Routing**: Wouter
- **Forms**: React Hook Form + Zod validation

## Features
1. **Dashboard**: Overview of showroom operations with key metrics
2. **Inventory Management**: Track cars with detailed information (make, model, year, color, mileage, etc.)
3. **Customer Management**: Manage buyers and sellers with contact information
4. **Sales Tracking**: Record and manage vehicle sales
5. **Purchase Management**: Track vehicle purchases from sellers
6. **Payment Processing**: Handle payment records and tracking
7. **Expense Management**: Track showroom expenses
8. **Reports**: Generate business insights and reports

## Project Structure
```
.
├── client/              # React frontend
│   ├── public/         # Static assets
│   └── src/
│       ├── components/ # UI components (including shadcn/ui)
│       ├── hooks/      # Custom React hooks
│       ├── lib/        # Utilities and query client
│       └── pages/      # Application pages
├── server/             # Express backend
│   ├── db.ts          # Database connection
│   ├── index.ts       # Server entry point
│   ├── routes.ts      # API routes
│   ├── storage.ts     # File storage handling
│   └── vite.ts        # Vite dev server setup
├── shared/            # Shared code between client and server
│   └── schema.ts      # Database schema and types
└── migrations/        # Database migrations (auto-generated)
```

## Database Schema
- **cars**: Vehicle inventory with specifications and status
- **car_images**: Multiple images per vehicle
- **customers**: Buyer and seller information
- **sales**: Sales transactions
- **purchases**: Purchase transactions
- **payments**: Payment records
- **expenses**: Expense tracking

## Configuration
- **Port**: 5000 (configured for Replit environment)
- **Host**: 0.0.0.0 (allows external connections)
- **Database**: Replit PostgreSQL (Helium) via DATABASE_URL environment variable
- **Dev Server**: Vite with HMR enabled

## Development Commands
- `npm run dev`: Start development server
- `npm run build`: Build for production
- `npm start`: Start production server
- `npm run check`: TypeScript type checking
- `npm run db:push`: Push database schema changes

## Recent Changes
- **Oct 27, 2025 (Evening)**: Critical payment calculation bug fixes and delivery letter improvements
  - **Bug Fix - Payment Calculation**:
    - Fixed critical payment calculation bug where payments were being double-counted
    - Root cause: Sale creation set initialPaid in totalPaid, then payment creation added to existing total
    - Solution: Changed payment creation/deletion to recalculate totalPaid from all payments instead of adding
    - Updated createPayment() to sum all payments for the sale after inserting new payment
    - Updated deletePayment() to recalculate totals from remaining payments after deletion
    - Modified sale-form.tsx to set initial totalPaid to "0.00" and let payment system update it
    - Result: Payment totals now correctly reflect actual sum of all payments made
  
  - **Enhancement - Currency Display**:
    - Replaced dollar sign icon ($) with "PKR" / "Rs" text throughout application
    - Updated sales table to show "Rs {amount}" with proper number formatting
    - All currency displays now consistently use Pakistani Rupee (Rs) format
    - Removed unused DollarSign icon import from sales page
  
  - **Enhancement - Delivery Letter**:
    - Removed AL RAZA MOTORS logo and watermark images for cleaner professional look
    - Added A4 page size styling for print with proper margins (15mm)
    - Added print-specific CSS to ensure only delivery letter prints
    - Added seller CNIC field to authorized signature section
    - Updated getSaleById() in storage to include seller details when sellerId is present
    - DeliveryLetterDialog now fetches full sale details (with seller) from /api/sales/:id
    - Seller name and CNIC displayed in authorized signature if available
    - Falls back to placeholder line if no seller information exists
  
  - **Verification**:
    - Server running without errors on port 5000
    - Hot module reloading working correctly
    - Payment calculations verified to sum correctly from all payments
    - Currency displays showing "Rs" instead of "$" throughout
    - Delivery letter renders with A4 styling and seller information when available

- **Oct 27, 2025 (Morning)**: Fresh GitHub import from Showroom-APP-v4 repository
  - **Initial Setup**:
    - Moved all project files from Showroom-APP-v4 subdirectory to root directory
    - Confirmed Node.js 20 environment and installed all npm dependencies (481 packages)
    - Connected to Replit PostgreSQL database using existing DATABASE_URL
    - Pushed database schema successfully using Drizzle Kit
    - Vite already configured with `allowedHosts: true` for Replit proxy compatibility
    - Created .gitignore file for proper version control (Node.js, build outputs, env files)
    - Set up development workflow "Server" on port 5000 with webview output
    - Configured deployment for autoscale with production build and start commands
    - Verified application is fully functional with dashboard displaying correctly
  
  - **Bug Fix - Sales Form**:
    - Fixed critical SelectItem error in sales form that was preventing form submission
    - Issue: SelectItem component cannot accept empty string as value prop
    - Solution: Implemented proper null handling with "NONE" sentinel value in UI layer
    - Form state now correctly stores null for optional seller field
    - Conversion from "NONE" to null happens in onValueChange handler before Zod validation
  
  - **Bug Fix - Delete Sale**:
    - Fixed delete sale to properly restore car availability status
    - Now sets car status back to "available" and clears soldDate when sale is deleted
    - Cascade deletes all associated payments when sale is deleted
    - Ensures data integrity and inventory accuracy
  
  - **Enhancement - Delivery Letter**:
    - Added payment history table showing all payments made for the sale
    - Fixed payment totals to display correct amounts (sale price, total paid, remaining balance)
    - Changed currency display from $ to Rs (Pakistani Rupees)
    - Added CNIC/ID Card number fields below customer and authorized signatures
    - Includes AL RAZA MOTORS header logo and watermark from provided business image
    - Improved formatting with proper spacing and professional layout
  
  - **Enhancement - Expense Management**:
    - Added edit functionality to expenses with dedicated dialog
    - Added delete functionality with confirmation dialog
    - Updated ExpenseForm component to support both create and edit modes
    - Added PATCH /api/expenses/:id and DELETE /api/expenses/:id endpoints
    - Implemented updateExpense and deleteExpense methods in storage layer
    - Added edit and delete action buttons to expense table rows
    - All changes properly invalidate cache to keep UI in sync
  
  - **Verification**:
    - All features confirmed working: sales form, delete sale with car restoration, payment management
    - Delivery letter displays correctly with payment history and proper formatting
    - Expense edit/delete operations work smoothly with proper error handling
    - Application running without errors - all pages displaying correctly

- **Oct 24, 2025**: Feature enhancements and rebranding
  - Fixed inventory page display issue (cars now showing properly)
  - Fixed sales page car selector dropdown (now displays available cars)
  - Added date filters to expenses page (today/week/month/all time)
  - Added date range filters to reports page with dynamic data updates
  - Enhanced reports page with detailed profit/loss breakdown:
    - Car sales profit (revenue - purchase costs)
    - Total expenses breakdown
    - Net profit calculation
  - Rebranded application from "Car Showroom" to "Al Raza Motors"

## Notes
- The application uses Neon serverless PostgreSQL for database
- Vite is configured to allow all hosts for Replit's proxy environment
- The dev server includes hot module reloading for fast development
- All database operations use Drizzle ORM for type safety
