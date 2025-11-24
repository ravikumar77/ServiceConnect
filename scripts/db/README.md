# Database Scripts for ServiceHub

This directory contains database management scripts for the ServiceHub marketplace application.

## Files

### `init.sql`
SQL initialization script that creates all database tables and enums from scratch.

**Usage:**
```bash
# Using psql directly
psql $DATABASE_URL -f scripts/db/init.sql

# Or using the Replit database pane
# Copy-paste the contents into the SQL editor
```

**What it does:**
- Creates all required PostgreSQL enums (user_role, booking_status, payment_status)
- Creates sessions table for Replit Auth
- Creates users, services, bookings, payments, and messages tables
- Creates all necessary indexes for query performance
- Sets up proper foreign key constraints

### `seed.ts`
TypeScript script that seeds the database with sample data for development.

**Usage:**
```bash
# Run the seed script
npx tsx scripts/db/seed.ts
```

**Sample data includes:**
- 4 test users (2 providers, 2 customers)
- 4 sample services (home cleaning, AC repair, piano lessons, resume writing)
- Realistic data with proper locations in India (Bangalore, Mumbai)
- All data properly linked with foreign key relationships

## Database Schema

The ServiceHub database consists of:

### Tables

1. **users**
   - User accounts for both providers and customers
   - Profile information (name, email, phone, location)
   - GPS coordinates for location-based services

2. **services**
   - Service listings created by providers
   - Includes description, hourly rate, category
   - Location and availability information

3. **bookings**
   - Customer bookings of provider services
   - Booking status tracking (pending, confirmed, completed, cancelled)
   - Payment status tracking

4. **payments**
   - Payment records for bookings
   - Razorpay integration data (order ID, payment ID, signature)
   - Payment status and amount tracking

5. **messages**
   - Real-time messaging between customers and providers
   - Linked to specific bookings

6. **sessions**
   - Session management for Replit Auth
   - Required for authentication system

## Running with Drizzle ORM

The project uses Drizzle ORM for database management. Instead of manual SQL, you can use:

```bash
# Generate migrations from schema
npm run db:generate

# Apply pending migrations
npm run db:push

# Reset database (development only)
npm run db:reset
```

## Safety Notes

- ⚠️ `init.sql` drops existing tables if they exist (safe for development only)
- ✅ Always backup production data before running scripts
- 🔐 Never commit `.env` files with database credentials
- 📝 Use Drizzle migrations for schema changes in production

## Troubleshooting

### Connection Issues
- Verify `DATABASE_URL` environment variable is set
- Check database is running and accessible
- Ensure user has proper permissions

### Foreign Key Errors
- Tables must be created in order: users → services/bookings → payments/messages
- `init.sql` handles this correctly

### UUID Generation
- Uses PostgreSQL's `gen_random_uuid()` function
- Requires UUID extension (enabled by default on most PostgreSQL installations)

## Development Workflow

1. **First time setup:**
   ```bash
   npx tsx scripts/db/seed.ts
   ```

2. **Schema changes:**
   ```bash
   npm run db:generate  # Create migration
   npm run db:push      # Apply migration
   ```

3. **Reset development DB:**
   ```bash
   npm run db:reset
   npx tsx scripts/db/seed.ts
   ```
