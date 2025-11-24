import {
  users,
  services,
  bookings,
  messages,
  payments,
  type User,
  type UpsertUser,
  type UpdateUserProfile,
  type UpdateUserRole,
  type Service,
  type InsertService,
  type UpdateService,
  type ServiceWithProvider,
  type Booking,
  type InsertBooking,
  type BookingWithDetails,
  type UpdateBookingStatus,
  type Message,
  type InsertMessage,
  type MessageWithSender,
  type Payment,
  type InsertPayment,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, or, desc } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserProfile(id: string, profile: UpdateUserProfile): Promise<User | undefined>;
  updateUserRole(id: string, roleData: UpdateUserRole): Promise<User | undefined>;

  // Service operations
  getAllServices(): Promise<ServiceWithProvider[]>;
  getService(id: string): Promise<ServiceWithProvider | undefined>;
  getProviderServices(providerId: string): Promise<Service[]>;
  createService(service: InsertService): Promise<Service>;
  updateService(id: string, service: UpdateService): Promise<Service | undefined>;
  deleteService(id: string): Promise<void>;

  // Booking operations
  getBooking(id: string): Promise<BookingWithDetails | undefined>;
  getCustomerBookings(customerId: string): Promise<BookingWithDetails[]>;
  getProviderBookings(providerId: string): Promise<BookingWithDetails[]>;
  createBooking(booking: InsertBooking): Promise<BookingWithDetails>;
  updateBookingStatus(id: string, status: UpdateBookingStatus): Promise<Booking | undefined>;

  // Message operations
  getBookingMessages(bookingId: string): Promise<MessageWithSender[]>;
  createMessage(message: InsertMessage): Promise<Message>;

  // Payment operations
  createPayment(payment: InsertPayment): Promise<Payment>;
  getPaymentByBookingId(bookingId: string): Promise<Payment | undefined>;
  updatePaymentStatus(paymentId: string, status: 'pending' | 'completed' | 'failed'): Promise<Payment | undefined>;
  updateBookingPaymentStatus(bookingId: string, status: 'pending' | 'completed' | 'failed'): Promise<Booking | undefined>;
}

export class DatabaseStorage implements IStorage {
  // ===== User Operations =====

  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUserProfile(id: string, profile: UpdateUserProfile): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({
        ...profile,
        updatedAt: new Date(),
      })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async updateUserRole(id: string, roleData: UpdateUserRole): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({
        role: roleData.role,
        updatedAt: new Date(),
      })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  // ===== Service Operations =====

  async getAllServices(): Promise<ServiceWithProvider[]> {
    const result = await db
      .select()
      .from(services)
      .leftJoin(users, eq(services.providerId, users.id))
      .where(eq(services.isActive, 1))
      .orderBy(desc(services.createdAt));

    return result.map(row => ({
      ...row.services,
      provider: row.users!,
    }));
  }

  async getService(id: string): Promise<ServiceWithProvider | undefined> {
    const [result] = await db
      .select()
      .from(services)
      .leftJoin(users, eq(services.providerId, users.id))
      .where(eq(services.id, id));

    if (!result) return undefined;

    return {
      ...result.services,
      provider: result.users!,
    };
  }

  async getProviderServices(providerId: string): Promise<Service[]> {
    return await db
      .select()
      .from(services)
      .where(and(
        eq(services.providerId, providerId),
        eq(services.isActive, 1)
      ))
      .orderBy(desc(services.createdAt));
  }

  async createService(serviceData: InsertService): Promise<Service> {
    const [service] = await db
      .insert(services)
      .values(serviceData)
      .returning();
    return service;
  }

  async updateService(id: string, serviceData: UpdateService): Promise<Service | undefined> {
    const [service] = await db
      .update(services)
      .set({
        ...serviceData,
        updatedAt: new Date(),
      })
      .where(eq(services.id, id))
      .returning();
    return service;
  }

  async deleteService(id: string): Promise<void> {
    await db
      .update(services)
      .set({ isActive: 0 })
      .where(eq(services.id, id));
  }

  // ===== Booking Operations =====

  async getBooking(id: string): Promise<BookingWithDetails | undefined> {
    const [result] = await db
      .select()
      .from(bookings)
      .leftJoin(services, eq(bookings.serviceId, services.id))
      .leftJoin(users, eq(services.providerId, users.id))
      .where(eq(bookings.id, id));

    if (!result || !result.services || !result.users) return undefined;

    const [customer] = await db
      .select()
      .from(users)
      .where(eq(users.id, result.bookings.customerId));

    if (!customer) return undefined;

    return {
      ...result.bookings,
      service: {
        ...result.services,
        provider: result.users,
      },
      customer,
    };
  }

  async getCustomerBookings(customerId: string): Promise<BookingWithDetails[]> {
    const results = await db
      .select()
      .from(bookings)
      .leftJoin(services, eq(bookings.serviceId, services.id))
      .leftJoin(users, eq(services.providerId, users.id))
      .where(eq(bookings.customerId, customerId))
      .orderBy(desc(bookings.createdAt));

    const customerData = await db
      .select()
      .from(users)
      .where(eq(users.id, customerId));

    const customer = customerData[0];
    if (!customer) return [];

    return results
      .filter(row => row.services && row.users)
      .map(row => ({
        ...row.bookings,
        service: {
          ...row.services!,
          provider: row.users!,
        },
        customer,
      }));
  }

  async getProviderBookings(providerId: string): Promise<BookingWithDetails[]> {
    const providerServices = await db
      .select()
      .from(services)
      .where(eq(services.providerId, providerId));

    const serviceIds = providerServices.map(s => s.id);
    if (serviceIds.length === 0) return [];

    const results = await db
      .select()
      .from(bookings)
      .leftJoin(services, eq(bookings.serviceId, services.id))
      .leftJoin(users, eq(services.providerId, users.id))
      .where(
        or(...serviceIds.map(id => eq(bookings.serviceId, id)))
      )
      .orderBy(desc(bookings.createdAt));

    const customerIds = Array.from(new Set(results.map(r => r.bookings.customerId)));
    const customers = await db
      .select()
      .from(users)
      .where(or(...customerIds.map(id => eq(users.id, id))));

    const customerMap = new Map(customers.map(c => [c.id, c]));

    return results
      .filter(row => row.services && row.users)
      .map(row => ({
        ...row.bookings,
        service: {
          ...row.services!,
          provider: row.users!,
        },
        customer: customerMap.get(row.bookings.customerId)!,
      }))
      .filter(booking => booking.customer);
  }

  async createBooking(bookingData: InsertBooking): Promise<BookingWithDetails> {
    // Get the service to calculate total cost
    const service = await this.getService(bookingData.serviceId);
    if (!service) {
      throw new Error("Service not found");
    }

    const totalCost = (parseFloat(service.hourlyRate) * bookingData.hours).toFixed(2);

    const [booking] = await db
      .insert(bookings)
      .values({
        ...bookingData,
        totalCost,
      })
      .returning();

    // Fetch customer details
    const [customer] = await db
      .select()
      .from(users)
      .where(eq(users.id, bookingData.customerId));

    if (!customer) {
      throw new Error("Customer not found");
    }

    return {
      ...booking,
      service: service,
      customer: customer,
    };
  }

  async updateBookingStatus(id: string, statusData: UpdateBookingStatus): Promise<Booking | undefined> {
    const [booking] = await db
      .update(bookings)
      .set({
        status: statusData.status,
        updatedAt: new Date(),
      })
      .where(eq(bookings.id, id))
      .returning();
    return booking;
  }

  // ===== Message Operations =====

  async getBookingMessages(bookingId: string): Promise<MessageWithSender[]> {
    const results = await db
      .select()
      .from(messages)
      .leftJoin(users, eq(messages.senderId, users.id))
      .where(eq(messages.bookingId, bookingId))
      .orderBy(messages.createdAt);

    return results
      .filter(row => row.users)
      .map(row => ({
        ...row.messages,
        sender: row.users!,
      }));
  }

  async createMessage(messageData: InsertMessage): Promise<Message> {
    const [message] = await db
      .insert(messages)
      .values(messageData)
      .returning();
    return message;
  }

  // ===== Payment Operations =====

  async createPayment(paymentData: InsertPayment): Promise<Payment> {
    const [payment] = await db
      .insert(payments)
      .values(paymentData)
      .returning();
    return payment;
  }

  async getPaymentByBookingId(bookingId: string): Promise<Payment | undefined> {
    const [payment] = await db
      .select()
      .from(payments)
      .where(eq(payments.bookingId, bookingId));
    return payment;
  }

  async updatePaymentStatus(paymentId: string, status: 'pending' | 'completed' | 'failed'): Promise<Payment | undefined> {
    const [payment] = await db
      .update(payments)
      .set({
        status,
        updatedAt: new Date(),
      })
      .where(eq(payments.id, paymentId))
      .returning();
    return payment;
  }

  async updateBookingPaymentStatus(bookingId: string, status: 'pending' | 'completed' | 'failed'): Promise<Booking | undefined> {
    const [booking] = await db
      .update(bookings)
      .set({
        paymentStatus: status,
        updatedAt: new Date(),
      })
      .where(eq(bookings.id, bookingId))
      .returning();
    return booking;
  }
}

export const storage = new DatabaseStorage();
