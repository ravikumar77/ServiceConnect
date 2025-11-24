/**
 * Database Seeding Script for ServiceHub
 * 
 * This script populates the database with sample data for development and testing.
 * Run with: npx tsx scripts/db/seed.ts
 */

import { drizzle } from 'drizzle-orm/neon-http';
import { users, services, bookings } from '../../shared/schema';
import { sql } from 'drizzle-orm';

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  throw new Error('DATABASE_URL environment variable is not set');
}

const db = drizzle({ connection: DATABASE_URL });

// Sample data
const sampleUsers = [
  {
    id: 'user-provider-1',
    email: 'john@example.com',
    firstName: 'John',
    lastName: 'Smith',
    role: 'provider' as const,
    mobileNumber: '9876543210',
    city: 'Bangalore',
    region: 'Karnataka',
    country: 'India',
    latitude: '12.9352',
    longitude: '77.6245',
  },
  {
    id: 'user-provider-2',
    email: 'sarah@example.com',
    firstName: 'Sarah',
    lastName: 'Johnson',
    role: 'provider' as const,
    mobileNumber: '9876543211',
    city: 'Mumbai',
    region: 'Maharashtra',
    country: 'India',
    latitude: '19.0760',
    longitude: '72.8777',
  },
  {
    id: 'user-customer-1',
    email: 'customer1@example.com',
    firstName: 'Priya',
    lastName: 'Patel',
    role: 'customer' as const,
    mobileNumber: '9876543212',
    city: 'Bangalore',
    region: 'Karnataka',
    country: 'India',
    latitude: '12.9352',
    longitude: '77.6245',
  },
  {
    id: 'user-customer-2',
    email: 'customer2@example.com',
    firstName: 'Rajesh',
    lastName: 'Kumar',
    role: 'customer' as const,
    mobileNumber: '9876543213',
    city: 'Mumbai',
    region: 'Maharashtra',
    country: 'India',
    latitude: '19.0760',
    longitude: '72.8777',
  },
];

const sampleServices = [
  {
    providerId: 'user-provider-1',
    name: 'Home Cleaning Service',
    description: 'Professional home cleaning with eco-friendly products. Includes dusting, vacuuming, mopping, and bathroom cleaning.',
    category: 'Home Services',
    hourlyRate: '500',
    currency: 'INR',
    city: 'Bangalore',
    region: 'Karnataka',
    country: 'India',
    latitude: '12.9352',
    longitude: '77.6245',
    isActive: 1,
  },
  {
    providerId: 'user-provider-1',
    name: 'AC Repair & Maintenance',
    description: 'Expert air conditioning repair, maintenance, and installation. 24/7 emergency service available.',
    category: 'Home Services',
    hourlyRate: '800',
    currency: 'INR',
    city: 'Bangalore',
    region: 'Karnataka',
    country: 'India',
    latitude: '12.9352',
    longitude: '77.6245',
    isActive: 1,
  },
  {
    providerId: 'user-provider-2',
    name: 'Piano Lessons',
    description: 'Professional piano lessons for beginners to advanced students. Flexible scheduling available.',
    category: 'Personal',
    hourlyRate: '1000',
    currency: 'INR',
    city: 'Mumbai',
    region: 'Maharashtra',
    country: 'India',
    latitude: '19.0760',
    longitude: '72.8777',
    isActive: 1,
  },
  {
    providerId: 'user-provider-2',
    name: 'Resume Writing Consultation',
    description: 'Professional resume and cover letter writing. Career counseling and interview preparation.',
    category: 'Professional',
    hourlyRate: '750',
    currency: 'INR',
    city: 'Mumbai',
    region: 'Maharashtra',
    country: 'India',
    latitude: '19.0760',
    longitude: '72.8777',
    isActive: 1,
  },
];

async function seed() {
  console.log('🌱 Starting database seed...');

  try {
    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await db.delete(bookings).execute();
    await db.delete(services).execute();
    await db.delete(users).execute();

    // Seed users
    console.log('👥 Seeding users...');
    for (const user of sampleUsers) {
      await db.insert(users).values(user).execute();
    }
    console.log(`✅ Added ${sampleUsers.length} users`);

    // Seed services
    console.log('🔧 Seeding services...');
    for (const service of sampleServices) {
      await db.insert(services).values({
        ...service,
        hourlyRate: service.hourlyRate as any,
      }).execute();
    }
    console.log(`✅ Added ${sampleServices.length} services`);

    console.log('🎉 Database seed completed successfully!');
    console.log('\n📊 Summary:');
    console.log(`   - Users: ${sampleUsers.length}`);
    console.log(`   - Services: ${sampleServices.length}`);
    console.log('\n💡 Tip: You can now login with any of the sample users to test the marketplace.');

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

seed();
