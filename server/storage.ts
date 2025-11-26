import {
  users,
  datasets,
  shares,
  requests,
  ledger,
  type User,
  type UpsertUser,
  type Dataset,
  type InsertDataset,
  type Share,
  type InsertShare,
  type Request,
  type InsertRequest,
  type LedgerEntry,
  type InsertLedger,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Dataset operations
  getDatasets(userId: string): Promise<Dataset[]>;
  getDataset(id: string): Promise<Dataset | undefined>;
  createDataset(dataset: InsertDataset): Promise<Dataset>;
  
  // Share operations
  getShares(userId: string): Promise<Share[]>;
  getShare(id: string): Promise<Share | undefined>;
  createShare(share: InsertShare): Promise<Share>;
  updateShare(id: string, data: Partial<InsertShare>): Promise<Share | undefined>;
  
  // Request operations
  getRequests(userId: string): Promise<Request[]>;
  getRequest(id: string): Promise<Request | undefined>;
  createRequest(request: InsertRequest): Promise<Request>;
  updateRequest(id: string, data: Partial<InsertRequest>): Promise<Request | undefined>;
  
  // Ledger operations
  getLedgerEntries(userId: string): Promise<LedgerEntry[]>;
  getLedgerEntry(id: string): Promise<LedgerEntry | undefined>;
  createLedgerEntry(entry: InsertLedger): Promise<LedgerEntry>;
  
  // Dashboard KPIs
  getDashboardKPIs(userId: string): Promise<{
    datasets: number;
    shares: number;
    pendingRequests: number;
    recoveredLast24h: number;
    owedAmount: number;
    currency: string;
    lastSync: string;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations (mandatory for Replit Auth)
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

  // Dataset operations
  async getDatasets(userId: string): Promise<Dataset[]> {
    return db
      .select()
      .from(datasets)
      .where(eq(datasets.userId, userId))
      .orderBy(desc(datasets.createdAt));
  }

  async getDataset(id: string): Promise<Dataset | undefined> {
    const [dataset] = await db.select().from(datasets).where(eq(datasets.id, id));
    return dataset;
  }

  async createDataset(dataset: InsertDataset): Promise<Dataset> {
    const [created] = await db.insert(datasets).values(dataset).returning();
    return created;
  }

  // Share operations
  async getShares(userId: string): Promise<Share[]> {
    return db
      .select()
      .from(shares)
      .where(eq(shares.userId, userId))
      .orderBy(desc(shares.createdAt));
  }

  async getShare(id: string): Promise<Share | undefined> {
    const [share] = await db.select().from(shares).where(eq(shares.id, id));
    return share;
  }

  async createShare(share: InsertShare): Promise<Share> {
    const [created] = await db.insert(shares).values(share).returning();
    return created;
  }

  async updateShare(id: string, data: Partial<InsertShare>): Promise<Share | undefined> {
    const [updated] = await db
      .update(shares)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(shares.id, id))
      .returning();
    return updated;
  }

  // Request operations
  async getRequests(userId: string): Promise<Request[]> {
    return db
      .select()
      .from(requests)
      .where(eq(requests.userId, userId))
      .orderBy(desc(requests.createdAt));
  }

  async getRequest(id: string): Promise<Request | undefined> {
    const [request] = await db.select().from(requests).where(eq(requests.id, id));
    return request;
  }

  async createRequest(request: InsertRequest): Promise<Request> {
    const [created] = await db.insert(requests).values(request).returning();
    return created;
  }

  async updateRequest(id: string, data: Partial<InsertRequest>): Promise<Request | undefined> {
    const [updated] = await db
      .update(requests)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(requests.id, id))
      .returning();
    return updated;
  }

  // Ledger operations
  async getLedgerEntries(userId: string): Promise<LedgerEntry[]> {
    return db
      .select()
      .from(ledger)
      .where(eq(ledger.userId, userId))
      .orderBy(desc(ledger.createdAt));
  }

  async getLedgerEntry(id: string): Promise<LedgerEntry | undefined> {
    const [entry] = await db.select().from(ledger).where(eq(ledger.id, id));
    return entry;
  }

  async createLedgerEntry(entry: InsertLedger): Promise<LedgerEntry> {
    const [created] = await db.insert(ledger).values(entry).returning();
    return created;
  }

  // Dashboard KPIs
  async getDashboardKPIs(userId: string): Promise<{
    datasets: number;
    shares: number;
    pendingRequests: number;
    recoveredLast24h: number;
    owedAmount: number;
    currency: string;
    lastSync: string;
  }> {
    const [datasetCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(datasets)
      .where(eq(datasets.userId, userId));

    const [shareCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(shares)
      .where(eq(shares.userId, userId));

    const [pendingCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(requests)
      .where(and(eq(requests.userId, userId), eq(requests.status, "pending")));

    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const [revenueResult] = await db
      .select({ total: sql<string>`COALESCE(SUM(amount), 0)` })
      .from(ledger)
      .where(
        and(
          eq(ledger.userId, userId),
          sql`${ledger.createdAt} >= ${twentyFourHoursAgo}`,
          sql`${ledger.transactionType} IN ('credit', 'payment_received', 'revenue')`
        )
      );

    const [owedResult] = await db
      .select({ total: sql<string>`COALESCE(SUM(compensation_amount), 0)` })
      .from(shares)
      .where(and(eq(shares.userId, userId), eq(shares.compensationStatus, "pending")));

    return {
      datasets: datasetCount?.count || 0,
      shares: shareCount?.count || 0,
      pendingRequests: pendingCount?.count || 0,
      recoveredLast24h: parseFloat(revenueResult?.total || "0"),
      owedAmount: parseFloat(owedResult?.total || "0"),
      currency: "USD",
      lastSync: new Date().toISOString(),
    };
  }
}

export const storage = new DatabaseStorage();
