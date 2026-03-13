# AgriPay - Agricultural Payment & Procurement Platform

## Overview

AgriPay is a digital platform that enables instant payments and transparent procurement for farmers. The system connects farmers directly with government agencies (FCI - Food Corporation of India) and provides administrative oversight for crop transactions. Built as a full-stack web application, it streamlines the agricultural supply chain by eliminating payment delays and providing real-time transaction processing.

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Changes (Rework)

- **Fixed**: `sell-crop-modal.tsx` used `React.useEffect` without importing React — now uses `useEffect` directly
- **Fixed**: Admin "Sell to FCI" button was passing `cropType` as the inventory item ID (UUID) — now calls `/api/inventory/sell-by-type/:cropType` endpoint
- **Fixed**: Approving a farmer verification now correctly sets `user.isVerified = true` and updates their FCI ID/state
- **Added**: `PATCH /api/user/profile` endpoint to update FCI ID, state, and role
- **Added**: `PATCH /api/inventory/sell-by-type/:cropType` endpoint to sell all stored inventory of a given type at MSP
- **Added**: `updateUser` and `sellInventoryByCropType` methods to storage layer
- **Added**: Onboarding page (`/onboarding`) for new farmers to submit FCI ID and state for verification
- **Added**: Verification status banner on farmer dashboard — blocks selling until verified
- **Updated**: MSP prices to current 2024-25 FCI rates (Wheat: ₹2275, Rice: ₹2183, Barley: ₹1735, Corn: ₹1870)
- **Updated**: Header shows user name and role badge
- **Updated**: Admin dashboard shows profit margin calculation when selling to FCI
- **Updated**: FCI dashboard removed mock/random data, uses real data only

## System Architecture

### Frontend Architecture
- **React with TypeScript**: Single-page application using functional components and hooks
- **Vite Build System**: Modern build tool for fast development and optimized production builds
- **Tailwind CSS + shadcn/ui**: Utility-first CSS framework with pre-built component library for consistent UI
- **React Query (@tanstack/react-query)**: Server state management for API data fetching and caching
- **Wouter**: Lightweight client-side routing library
- **Mobile-First Design**: Responsive design with bottom navigation optimized for mobile users

### Backend Architecture
- **Express.js Server**: RESTful API server with middleware for logging and error handling
- **Node.js with ESM**: Modern JavaScript modules using TypeScript compilation
- **Session-Based Authentication**: Express sessions with PostgreSQL storage for persistent login state
- **Replit OAuth Integration**: Authentication provider integration with OpenID Connect
- **Role-Based Access Control**: Three user roles (farmer, admin, fci) with route-level authorization

### Database Design
- **PostgreSQL with Drizzle ORM**: Type-safe database operations with schema validation
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **Schema Structure**:
  - Users table with role-based access (farmer/admin/fci)
  - Crops table for farmer crop listings with status tracking
  - Transactions table for payment records
  - Inventory table for FCI stock management
  - Verifications table for admin approval workflows
  - Sessions table for authentication state

### Authentication & Authorization
- **Replit OAuth**: OpenID Connect integration for secure user authentication
- **Passport.js Strategy**: OAuth middleware with session management
- **Role-Based Middleware**: Route protection based on user roles
- **Session Storage**: PostgreSQL-backed sessions with connect-pg-simple

### State Management
- **React Query**: Server state caching and synchronization
- **React Hook Form**: Form state management with Zod validation
- **React Context**: Local UI state for modals and notifications
- **URL-Based Routing**: Client-side navigation state

### Data Validation
- **Zod Schemas**: Runtime type validation for API requests and responses
- **Drizzle Zod Integration**: Database schema validation with TypeScript inference
- **Form Validation**: Client-side validation with React Hook Form resolvers

### Development Tools
- **TypeScript**: Type safety across frontend and backend
- **ESBuild**: Fast JavaScript bundling for production builds
- **Hot Module Replacement**: Development server with instant updates
- **Path Mapping**: Absolute imports with @ aliases for cleaner code structure

## External Dependencies

### Database & Storage
- **Neon Database**: Serverless PostgreSQL hosting with automatic scaling
- **Drizzle ORM**: Type-safe database queries with migration support
- **Drizzle Kit**: Database migration and schema management tools

### Authentication
- **Replit OAuth**: Primary authentication provider
- **OpenID Connect**: Industry-standard authentication protocol
- **Passport.js**: Authentication middleware with strategy pattern

### UI Libraries
- **Radix UI**: Unstyled, accessible component primitives
- **shadcn/ui**: Pre-styled components built on Radix UI
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide Icons**: Consistent icon library

### Development & Build
- **Vite**: Fast build tool with plugin ecosystem
- **PostCSS**: CSS processing with Tailwind integration
- **TypeScript Compiler**: Static type checking and compilation

### Session Management
- **Express Session**: Server-side session middleware
- **Connect PG Simple**: PostgreSQL session store adapter

### Form Handling
- **React Hook Form**: Performant form library with minimal re-renders
- **Hookform Resolvers**: Integration with validation libraries

### Date & Utility
- **Date-fns**: Modern date utility library
- **Class Variance Authority**: Type-safe CSS class composition
- **clsx**: Conditional className utility