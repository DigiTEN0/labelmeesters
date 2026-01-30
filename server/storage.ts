import { requests, businessRequests, adminUsers, type Request, type InsertRequest, type BusinessRequest, type InsertBusinessRequest } from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  createRequest(request: InsertRequest): Promise<Request>;
  getRequest(id: number): Promise<Request | undefined>;
  getAllRequests(): Promise<Request[]>;
  updateRequestStatus(id: number, status: string): Promise<Request | undefined>;
  
  createBusinessRequest(request: InsertBusinessRequest): Promise<BusinessRequest>;
  getAllBusinessRequests(): Promise<BusinessRequest[]>;
  updateBusinessRequestStatus(id: number, status: string): Promise<BusinessRequest | undefined>;
  
  getAdminByEmail(email: string): Promise<{ id: number; email: string; password: string } | undefined>;
  createAdmin(email: string, password: string): Promise<{ id: number; email: string }>;
}

export class DatabaseStorage implements IStorage {
  async createRequest(insertRequest: InsertRequest): Promise<Request> {
    const [request] = await db.insert(requests).values(insertRequest).returning();
    return request;
  }

  async getRequest(id: number): Promise<Request | undefined> {
    const [request] = await db.select().from(requests).where(eq(requests.id, id));
    return request;
  }

  async getAllRequests(): Promise<Request[]> {
    return db.select().from(requests).orderBy(desc(requests.createdAt));
  }

  async updateRequestStatus(id: number, status: string): Promise<Request | undefined> {
    const [updated] = await db.update(requests).set({ status }).where(eq(requests.id, id)).returning();
    return updated;
  }

  async createBusinessRequest(insertRequest: InsertBusinessRequest): Promise<BusinessRequest> {
    const [request] = await db.insert(businessRequests).values(insertRequest).returning();
    return request;
  }

  async getAllBusinessRequests(): Promise<BusinessRequest[]> {
    return db.select().from(businessRequests).orderBy(desc(businessRequests.createdAt));
  }

  async updateBusinessRequestStatus(id: number, status: string): Promise<BusinessRequest | undefined> {
    const [updated] = await db.update(businessRequests).set({ status }).where(eq(businessRequests.id, id)).returning();
    return updated;
  }

  async getAdminByEmail(email: string): Promise<{ id: number; email: string; password: string } | undefined> {
    const [admin] = await db.select().from(adminUsers).where(eq(adminUsers.email, email));
    return admin;
  }

  async createAdmin(email: string, password: string): Promise<{ id: number; email: string }> {
    const [admin] = await db.insert(adminUsers).values({ email, password }).returning({ id: adminUsers.id, email: adminUsers.email });
    return admin;
  }
}

export const storage = new DatabaseStorage();
