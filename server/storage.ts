import {
  users,
  crops,
  transactions,
  inventory,
  verifications,
  type User,
  type UpsertUser,
  type InsertCrop,
  type Crop,
  type InsertTransaction,
  type Transaction,
  type InsertInventory,
  type Inventory,
  type InsertVerification,
  type Verification,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User>;
  
  // Crop operations
  createCrop(crop: InsertCrop): Promise<Crop>;
  getCropsByFarmer(farmerId: string): Promise<Crop[]>;
  getCrop(id: string): Promise<Crop | undefined>;
  updateCropStatus(id: string, status: string, actualPrice?: string): Promise<void>;
  
  // Transaction operations
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  getTransactionsByFarmer(farmerId: string): Promise<Transaction[]>;
  
  // Inventory operations
  createInventory(inventory: InsertInventory): Promise<Inventory>;
  getInventory(): Promise<Inventory[]>;
  updateInventory(id: string, updates: Partial<Inventory>): Promise<void>;
  sellInventoryByCropType(cropType: string, salePrice: string): Promise<void>;
  
  // Verification operations
  createVerification(verification: InsertVerification): Promise<Verification>;
  getPendingVerifications(): Promise<Verification[]>;
  updateVerificationStatus(id: string, status: string, reviewedBy: string): Promise<void>;
  
  // Analytics
  getFarmerStats(farmerId: string): Promise<{
    totalEarnings: number;
    monthlyEarnings: number;
    totalSales: number;
  }>;
  getAdminStats(): Promise<{
    activeFarmers: number;
    godownCapacity: number;
    pendingVerifications: number;
    totalInventoryValue: number;
  }>;
  getFciStats(): Promise<{
    totalProcurement: number;
    monthlyProcurement: number;
    procurementByType: Array<{
      cropType: string;
      quantity: number;
      value: number;
    }>;
    regionalData: Array<{
      state: string;
      farmers: number;
      quantity: number;
    }>;
  }>;
}

export class DatabaseStorage implements IStorage {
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

  async updateUser(id: string, updates: Partial<User>): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async createCrop(crop: InsertCrop): Promise<Crop> {
    const [newCrop] = await db.insert(crops).values(crop).returning();
    return newCrop;
  }

  async getCropsByFarmer(farmerId: string): Promise<Crop[]> {
    return await db
      .select()
      .from(crops)
      .where(eq(crops.farmerId, farmerId))
      .orderBy(desc(crops.createdAt));
  }

  async getCrop(id: string): Promise<Crop | undefined> {
    const [crop] = await db.select().from(crops).where(eq(crops.id, id));
    return crop;
  }

  async updateCropStatus(id: string, status: string, actualPrice?: string): Promise<void> {
    const updateData: any = { status, updatedAt: new Date() };
    if (actualPrice) {
      updateData.actualPrice = actualPrice;
    }
    await db.update(crops).set(updateData).where(eq(crops.id, id));
  }

  async createTransaction(transaction: InsertTransaction): Promise<Transaction> {
    const [newTransaction] = await db.insert(transactions).values(transaction).returning();
    return newTransaction;
  }

  async getTransactionsByFarmer(farmerId: string): Promise<Transaction[]> {
    return await db
      .select()
      .from(transactions)
      .where(eq(transactions.farmerId, farmerId))
      .orderBy(desc(transactions.createdAt));
  }

  async createInventory(inventoryItem: InsertInventory): Promise<Inventory> {
    const [newInventory] = await db.insert(inventory).values(inventoryItem).returning();
    return newInventory;
  }

  async getInventory(): Promise<Inventory[]> {
    return await db.select().from(inventory).orderBy(desc(inventory.createdAt));
  }

  async updateInventory(id: string, updates: Partial<Inventory>): Promise<void> {
    await db.update(inventory).set({ ...updates, updatedAt: new Date() }).where(eq(inventory.id, id));
  }

  async sellInventoryByCropType(cropType: string, salePrice: string): Promise<void> {
    const msp = parseFloat(salePrice);
    const items = await db
      .select()
      .from(inventory)
      .where(and(eq(inventory.cropType, cropType), eq(inventory.status, "stored")));
    
    for (const item of items) {
      const profitMargin = (msp - parseFloat(item.purchasePrice)).toString();
      await db
        .update(inventory)
        .set({
          status: "sold",
          soldToFci: true,
          salePrice,
          profitMargin,
          updatedAt: new Date(),
        })
        .where(eq(inventory.id, item.id));
    }
  }

  async createVerification(verification: InsertVerification): Promise<Verification> {
    const [newVerification] = await db.insert(verifications).values(verification).returning();
    return newVerification;
  }

  async getPendingVerifications(): Promise<Verification[]> {
    return await db
      .select()
      .from(verifications)
      .where(eq(verifications.status, "pending"))
      .orderBy(desc(verifications.createdAt));
  }

  async updateVerificationStatus(id: string, status: string, reviewedBy: string): Promise<void> {
    const [verification] = await db
      .update(verifications)
      .set({
        status,
        reviewedBy,
        reviewedAt: new Date(),
      })
      .where(eq(verifications.id, id))
      .returning();

    if (status === "approved" && verification) {
      await db
        .update(users)
        .set({ isVerified: true, fciId: verification.fciId, state: verification.state, updatedAt: new Date() })
        .where(eq(users.id, verification.userId));
    }
  }

  async getFarmerStats(farmerId: string): Promise<{
    totalEarnings: number;
    monthlyEarnings: number;
    totalSales: number;
  }> {
    const allTransactions = await db
      .select()
      .from(transactions)
      .where(eq(transactions.farmerId, farmerId));

    const totalEarnings = allTransactions.reduce((sum, t) => sum + parseFloat(t.amount), 0);
    
    const thisMonth = new Date();
    thisMonth.setDate(1);
    const monthlyTransactions = allTransactions.filter(t => t.createdAt >= thisMonth);
    const monthlyEarnings = monthlyTransactions.reduce((sum, t) => sum + parseFloat(t.amount), 0);
    
    return {
      totalEarnings,
      monthlyEarnings,
      totalSales: allTransactions.length,
    };
  }

  async getAdminStats(): Promise<{
    activeFarmers: number;
    godownCapacity: number;
    pendingVerifications: number;
    totalInventoryValue: number;
  }> {
    const farmers = await db.select().from(users).where(eq(users.role, "farmer"));
    const pendingVerifs = await db.select().from(verifications).where(eq(verifications.status, "pending"));
    const inventoryItems = await db.select().from(inventory);
    
    const totalInventoryValue = inventoryItems.reduce(
      (sum, item) => sum + parseFloat(item.purchasePrice) * parseFloat(item.quantity),
      0
    );
    
    return {
      activeFarmers: farmers.length,
      godownCapacity: 78, // Mock percentage
      pendingVerifications: pendingVerifs.length,
      totalInventoryValue,
    };
  }

  async getFciStats(): Promise<{
    totalProcurement: number;
    monthlyProcurement: number;
    procurementByType: Array<{
      cropType: string;
      quantity: number;
      value: number;
    }>;
    regionalData: Array<{
      state: string;
      farmers: number;
      quantity: number;
    }>;
  }> {
    const inventoryItems = await db.select().from(inventory);
    const allFarmers = await db.select().from(users).where(eq(users.role, "farmer"));
    
    const totalProcurement = inventoryItems.reduce((sum, item) => sum + parseFloat(item.quantity), 0);
    
    const thisMonth = new Date();
    thisMonth.setDate(1);
    const monthlyItems = inventoryItems.filter(item => item.createdAt >= thisMonth);
    const monthlyProcurement = monthlyItems.reduce((sum, item) => sum + parseFloat(item.quantity), 0);
    
    // Group by crop type
    const procurementByType = inventoryItems.reduce((acc, item) => {
      const existing = acc.find(p => p.cropType === item.cropType);
      if (existing) {
        existing.quantity += parseFloat(item.quantity);
        existing.value += parseFloat(item.purchasePrice) * parseFloat(item.quantity);
      } else {
        acc.push({
          cropType: item.cropType,
          quantity: parseFloat(item.quantity),
          value: parseFloat(item.purchasePrice) * parseFloat(item.quantity),
        });
      }
      return acc;
    }, [] as Array<{ cropType: string; quantity: number; value: number }>);
    
    // Group by state
    const regionalData = allFarmers.reduce((acc, farmer) => {
      if (!farmer.state) return acc;
      const existing = acc.find(r => r.state === farmer.state);
      if (existing) {
        existing.farmers += 1;
      } else {
        acc.push({
          state: farmer.state,
          farmers: 1,
          quantity: 0, // This would need more complex calculation
        });
      }
      return acc;
    }, [] as Array<{ state: string; farmers: number; quantity: number }>);
    
    return {
      totalProcurement,
      monthlyProcurement,
      procurementByType,
      regionalData,
    };
  }
}

export const storage = new DatabaseStorage();
