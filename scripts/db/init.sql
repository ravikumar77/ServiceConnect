-- ServiceHub Database Initialization Script
-- This script creates all necessary tables and enums for the marketplace

-- Drop existing types and tables if they exist (for development)
DROP TABLE IF EXISTS "messages" CASCADE;
DROP TABLE IF EXISTS "payments" CASCADE;
DROP TABLE IF EXISTS "bookings" CASCADE;
DROP TABLE IF EXISTS "services" CASCADE;
DROP TABLE IF EXISTS "sessions" CASCADE;
DROP TABLE IF EXISTS "users" CASCADE;

DROP TYPE IF EXISTS "user_role" CASCADE;
DROP TYPE IF EXISTS "booking_status" CASCADE;
DROP TYPE IF EXISTS "payment_status" CASCADE;

-- Create Enums
CREATE TYPE "user_role" AS ENUM ('provider', 'customer');
CREATE TYPE "booking_status" AS ENUM ('pending', 'confirmed', 'completed', 'cancelled');
CREATE TYPE "payment_status" AS ENUM ('pending', 'completed', 'failed');

-- Sessions table (required for Replit Auth)
CREATE TABLE "sessions" (
  "sid" varchar PRIMARY KEY,
  "sess" jsonb NOT NULL,
  "expire" timestamp NOT NULL
);

CREATE INDEX "IDX_session_expire" ON "sessions" ("expire");

-- Users table
CREATE TABLE "users" (
  "id" varchar PRIMARY KEY DEFAULT gen_random_uuid(),
  "email" varchar UNIQUE,
  "first_name" varchar,
  "last_name" varchar,
  "profile_image_url" varchar,
  "role" "user_role" NOT NULL DEFAULT 'customer',
  "mobile_number" varchar,
  "city" varchar,
  "region" varchar,
  "country" varchar,
  "latitude" decimal(10, 7),
  "longitude" decimal(10, 7),
  "created_at" timestamp DEFAULT CURRENT_TIMESTAMP,
  "updated_at" timestamp DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX "idx_users_email" ON "users" ("email");
CREATE INDEX "idx_users_role" ON "users" ("role");

-- Services table
CREATE TABLE "services" (
  "id" varchar PRIMARY KEY DEFAULT gen_random_uuid(),
  "provider_id" varchar NOT NULL REFERENCES "users"("id"),
  "name" varchar(255) NOT NULL,
  "description" text NOT NULL,
  "hourly_rate" decimal(10, 2) NOT NULL,
  "currency" varchar(3) NOT NULL DEFAULT 'USD',
  "category" varchar(100),
  "availability" jsonb,
  "city" varchar,
  "region" varchar,
  "country" varchar,
  "latitude" decimal(10, 7),
  "longitude" decimal(10, 7),
  "is_active" integer NOT NULL DEFAULT 1,
  "created_at" timestamp DEFAULT CURRENT_TIMESTAMP,
  "updated_at" timestamp DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX "idx_services_provider" ON "services" ("provider_id");
CREATE INDEX "idx_services_category" ON "services" ("category");
CREATE INDEX "idx_services_active" ON "services" ("is_active");
CREATE INDEX "idx_services_location" ON "services" ("city", "region");

-- Bookings table
CREATE TABLE "bookings" (
  "id" varchar PRIMARY KEY DEFAULT gen_random_uuid(),
  "service_id" varchar NOT NULL REFERENCES "services"("id"),
  "customer_id" varchar NOT NULL REFERENCES "users"("id"),
  "booking_date" timestamp NOT NULL,
  "start_time" varchar NOT NULL,
  "hours" integer NOT NULL,
  "total_cost" decimal(10, 2) NOT NULL,
  "currency" varchar(3) NOT NULL DEFAULT 'INR',
  "status" "booking_status" NOT NULL DEFAULT 'pending',
  "payment_status" "payment_status" NOT NULL DEFAULT 'pending',
  "notes" text,
  "created_at" timestamp DEFAULT CURRENT_TIMESTAMP,
  "updated_at" timestamp DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX "idx_bookings_service" ON "bookings" ("service_id");
CREATE INDEX "idx_bookings_customer" ON "bookings" ("customer_id");
CREATE INDEX "idx_bookings_status" ON "bookings" ("status");
CREATE INDEX "idx_bookings_date" ON "bookings" ("booking_date");

-- Payments table
CREATE TABLE "payments" (
  "id" varchar PRIMARY KEY DEFAULT gen_random_uuid(),
  "booking_id" varchar NOT NULL REFERENCES "bookings"("id"),
  "razorpay_order_id" varchar,
  "razorpay_payment_id" varchar,
  "razorpay_signature" varchar,
  "amount" decimal(10, 2) NOT NULL,
  "currency" varchar(3) NOT NULL DEFAULT 'INR',
  "status" "payment_status" NOT NULL DEFAULT 'pending',
  "created_at" timestamp DEFAULT CURRENT_TIMESTAMP,
  "updated_at" timestamp DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX "idx_payments_booking" ON "payments" ("booking_id");
CREATE INDEX "idx_payments_status" ON "payments" ("status");

-- Messages table
CREATE TABLE "messages" (
  "id" varchar PRIMARY KEY DEFAULT gen_random_uuid(),
  "booking_id" varchar NOT NULL REFERENCES "bookings"("id"),
  "sender_id" varchar NOT NULL REFERENCES "users"("id"),
  "content" text NOT NULL,
  "created_at" timestamp DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX "idx_messages_booking" ON "messages" ("booking_id");
CREATE INDEX "idx_messages_sender" ON "messages" ("sender_id");
CREATE INDEX "idx_messages_created" ON "messages" ("created_at");

-- Grant permissions (if using specific database users)
-- GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO servicehub_user;
