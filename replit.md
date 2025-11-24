# Service Marketplace - Two-Sided Platform

## Overview
A two-sided marketplace connecting service providers with customers for hourly-rate services. Providers register, create service offerings, and receive bookings. Customers discover local services and book them on an hourly basis. Built with Replit Auth, PostgreSQL, and follows an Airbnb-inspired design aesthetic.

## Recent Changes (November 24, 2025)
- **Payment Integration (Razorpay):**
  - Integrated Razorpay for secure payments (optimized for India)
  - Payment checkout with INR currency display
  - Payment verification with signature validation
  - Payment status tracking in bookings
  - Secure payment flow from booking to completion
  
- **India-Specific Features:**
  - Default currency: INR (Indian Rupees)
  - Razorpay integration for Indian customers
  - Mobile number field for customer contact
  - Location-based services for India operations
  - INR formatting in all price displays

- **Messaging System:**
  - Real-time customer-provider messaging tied to bookings
  - Bidirectional communication on booking details page
  - Message polling every 3 seconds
  - View messages for past and active bookings

- **Geolocation Integration:** 
  - Browser geolocation API with GPS coordinates
  - Auto-detected location on service creation
  - Proximity-based service sorting
  - Fallback to profile location if GPS unavailable

- Other: Fixed header navigation, Airbnb-inspired design, Replit Auth dual roles

## Project Architecture

### Tech Stack
- **Frontend:** React 18, TypeScript, Wouter (routing), TanStack Query
- **Backend:** Express, TypeScript
- **Database:** PostgreSQL (Neon) with Drizzle ORM
- **Auth:** Replit Auth (OIDC) with session management
- **Styling:** Tailwind CSS, shadcn/ui components
- **Design:** Airbnb-inspired aesthetic with Inter font

### Database Schema

#### Users Table
- `id` (varchar, primary key) - Replit Auth sub claim
- `email` (varchar, not null) - User email from auth
- `name` (varchar) - Display name
- `role` (enum: 'customer' | 'provider') - User role (switchable)
- `bio` (text) - User bio/description
- `location` (varchar) - City, state format
- `latitude`, `longitude` (decimal, optional) - Coordinates for distance calculations

#### Services Table
- `id` (serial, primary key)
- `providerId` (varchar, foreign key to users.id)
- `title` (varchar, not null) - Service title
- `description` (text, not null) - Detailed description
- `category` (varchar, not null) - Service category
- `hourlyRate` (integer, not null) - Rate in cents
- `location` (varchar, not null) - Service location
- `latitude`, `longitude` (decimal, optional) - Service coordinates
- `isActive` (boolean, default true) - Soft delete flag
- Relations: provider (one-to-many)

#### Bookings Table
- `id` (serial, primary key)
- `serviceId` (integer, foreign key to services.id)
- `customerId` (varchar, foreign key to users.id)
- `startTime` (timestamp, not null) - Booking start
- `endTime` (timestamp, not null) - Booking end
- `totalHours` (integer, not null) - Duration in hours
- `totalCost` (integer, not null) - Total cost in cents
- `status` (enum: 'pending' | 'confirmed' | 'cancelled' | 'completed')
- `notes` (text, optional) - Customer notes
- Relations: service (many-to-one), customer (many-to-one)

### Key Features

#### Authentication & Roles
- Replit Auth OIDC integration
- Dual role system: users can be both provider and customer
- Role switching via profile page
- Session-based authentication with PostgreSQL session store

#### Provider Features
- Service creation and management with auto-detected GPS location
- Provider dashboard with sidebar navigation
- View incoming bookings
- Update booking status (confirm, complete)
- Profile management with bio and location
- Location coordinates automatically captured during service creation

#### Customer Features
- Service discovery with category filtering
- Location-based search with GPS coordinates (auto-detected when available)
- Services automatically sorted by proximity to customer
- Fallback to profile location if GPS permission denied
- Service detail view with availability
- Hourly booking system with cost calculation
- View and manage bookings
- Update booking status (cancel)
- Profile management with location coordinates

#### Design Guidelines (design_guidelines.md)
- **Font:** Inter (Google Fonts)
- **Color Scheme:** Primary (rose), accent (orange), muted neutrals
- **Layout:** Card-based layouts with elevation
- **Components:** shadcn/ui with custom Airbnb-inspired styling
- **Spacing:** Consistent padding (p-6 for cards, p-4 for sections)
- **Borders:** Subtle borders (border-gray-200)
- **Buttons:** Rounded, sized variants with hover states

### API Endpoints

#### Auth
- `GET /api/auth/user` - Get current user
- `GET /api/auth/login` - Initiate login (Replit Auth)
- `GET /api/auth/logout` - Logout
- `GET /api/auth/callback` - OIDC callback

#### User Profile
- `PATCH /api/user/profile` - Update profile (name, bio, location, coordinates)
- `PATCH /api/user/role` - Switch user role (provider/customer)

#### Services
- `GET /api/services` - Get all active services
- `GET /api/services/:id` - Get service detail
- `GET /api/provider/services` - Get provider's services
- `POST /api/services` - Create service (provider only)
- `PATCH /api/services/:id` - Update service (owner only)
- `DELETE /api/services/:id` - Soft delete service (owner only)

#### Bookings
- `GET /api/bookings` - Get customer's bookings
- `GET /api/provider/bookings` - Get provider's bookings
- `POST /api/bookings` - Create booking (customer only, cannot book own service)
- `PATCH /api/bookings/:id/status` - Update booking status (owner or service provider only)

### Security & Authorization
- All endpoints require authentication except landing page
- Providers cannot book their own services
- Providers cannot create bookings while in provider role
- Only booking owner or service provider can update booking status
- Only service owner can edit/delete their services
- Role checks enforced on both frontend and backend

### Frontend Structure

#### Pages
- `/` - Landing page (unauthenticated) or Home (authenticated)
- `/discover` - Service discovery
- `/services/:id` - Service detail
- `/services/create` - Create service (provider only)
- `/services/:id/edit` - Edit service (owner only)
- `/provider/dashboard` - Provider dashboard with sidebar
- `/bookings` - Customer bookings
- `/profile` - User profile and role management

#### Components
- `Header` - Navigation with auth status and role switcher
- `ServiceCard` - Service display card with image, details, pricing
- `BookingCard` - Booking display with status badges and actions
- `Footer` - Site footer with links

#### Key Hooks
- `useAuth()` - Authentication state and user info
- `useQuery()` - Data fetching with TanStack Query
- `useMutation()` - Data mutations with cache invalidation

### Geolocation Features
- **Browser Geolocation API:** Uses native browser GPS when user permits
- **Auto-Detection:** Service creation automatically captures provider's GPS location
- **Smart Discovery:** Customer service discovery auto-detects current location and sorts results by proximity
- **Permission Handling:** Graceful fallback to saved profile location if permission denied
- **Error Messages:** User-friendly explanations when location unavailable
- **Proximity Sorting:** Services with coordinates automatically sorted closest-first

### Known Limitations
- **Map Visualization:** No interactive map display yet (can add Google Maps or Mapbox in next phase)
- **Geocoding:** No address-to-coordinates conversion (uses GPS directly)
- **Availability:** No availability calendar or scheduling constraints (MVP scope)
- **Payments:** No payment integration (MVP scope)
- **Reviews:** No rating/review system (MVP scope)

### Development Workflow
1. Schema changes: Update `shared/schema.ts`, run `npm run db:push`
2. Backend changes: Update `server/routes.ts` or `server/storage.ts`
3. Frontend changes: Update pages/components in `client/src/`
4. Design changes: Update `design_guidelines.md` and `client/index.css`
5. Testing: Use `run_test` tool for end-to-end playwright tests

### User Preferences
- Design aesthetic: Airbnb-inspired with card-based layouts
- Authentication: Replit Auth (OIDC)
- Database: PostgreSQL for persistence
- Minimal MVP scope with core booking functionality
