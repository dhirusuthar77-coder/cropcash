import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertCropSchema, insertTransactionSchema, insertInventorySchema, insertVerificationSchema } from "@shared/schema";
import { randomUUID } from "crypto";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Update user profile
  app.patch('/api/user/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { fciId, state, role } = req.body;
      const updates: any = {};
      if (fciId !== undefined) updates.fciId = fciId;
      if (state !== undefined) updates.state = state;
      if (role !== undefined) updates.role = role;
      const user = await storage.updateUser(userId, updates);
      res.json(user);
    } catch (error) {
      console.error("Error updating profile:", error);
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  // Crop management routes
  app.post('/api/crops', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || user.role !== 'farmer') {
        return res.status(403).json({ message: "Only farmers can create crop entries" });
      }

      const cropData = insertCropSchema.parse({
        ...req.body,
        farmerId: userId,
      });

      const crop = await storage.createCrop(cropData);
      res.json(crop);
    } catch (error) {
      console.error("Error creating crop:", error);
      res.status(400).json({ message: "Invalid crop data" });
    }
  });

  app.get('/api/crops/farmer', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const crops = await storage.getCropsByFarmer(userId);
      res.json(crops);
    } catch (error) {
      console.error("Error fetching farmer crops:", error);
      res.status(500).json({ message: "Failed to fetch crops" });
    }
  });

  // Transaction routes
  app.post('/api/transactions', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || (user.role !== 'admin' && user.role !== 'farmer')) {
        return res.status(403).json({ message: "Unauthorized" });
      }

      // Generate transaction ID and UPI reference
      const transactionId = `TXN${randomUUID().slice(0, 10).toUpperCase()}`;
      const upiReference = `${Date.now()}${Math.random().toString().slice(2, 8)}`;

      const transactionData = insertTransactionSchema.parse({
        ...req.body,
        transactionId,
        upiReference,
      });

      const transaction = await storage.createTransaction(transactionData);
      
      // Update crop status to paid
      if (transaction.cropId) {
        await storage.updateCropStatus(transaction.cropId, 'paid', transaction.amount);
        
        // Create inventory entry for admin
        const crop = await storage.getCrop(transaction.cropId);
        if (crop) {
          await storage.createInventory({
            cropId: crop.id,
            cropType: crop.cropType,
            quantity: crop.quantity,
            purchasePrice: transaction.amount,
            godownLocation: "Main Godown", // Default location
            sacksUsed: Math.ceil(parseFloat(crop.quantity) / 10), // Estimate 10 quintals per sack
          });
        }
      }

      res.json(transaction);
    } catch (error) {
      console.error("Error creating transaction:", error);
      res.status(400).json({ message: "Invalid transaction data" });
    }
  });

  app.get('/api/transactions/farmer', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const transactions = await storage.getTransactionsByFarmer(userId);
      res.json(transactions);
    } catch (error) {
      console.error("Error fetching farmer transactions:", error);
      res.status(500).json({ message: "Failed to fetch transactions" });
    }
  });

  // Inventory routes (Admin only)
  app.get('/api/inventory', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || (user.role !== 'admin' && user.role !== 'fci')) {
        return res.status(403).json({ message: "Admin or FCI access required" });
      }

      const inventory = await storage.getInventory();
      res.json(inventory);
    } catch (error) {
      console.error("Error fetching inventory:", error);
      res.status(500).json({ message: "Failed to fetch inventory" });
    }
  });

  app.patch('/api/inventory/sell-by-type/:cropType', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const { cropType } = req.params;
      const mspPrices: { [key: string]: number } = {
        wheat: 2275,
        rice: 2183,
        barley: 1735,
        corn: 1870,
      };
      const salePrice = (mspPrices[cropType] || 2000).toString();

      await storage.sellInventoryByCropType(cropType, salePrice);
      res.json({ message: `All stored ${cropType} inventory sold to FCI at MSP ₹${salePrice}/quintal` });
    } catch (error) {
      console.error("Error selling inventory by type:", error);
      res.status(500).json({ message: "Failed to sell inventory" });
    }
  });

  app.patch('/api/inventory/:id/sell', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const { id } = req.params;
      const { salePrice } = req.body;
      
      const inventory = await storage.getInventory();
      const item = inventory.find(i => i.id === id);
      
      if (!item) {
        return res.status(404).json({ message: "Inventory item not found" });
      }

      const profitMargin = parseFloat(salePrice) - parseFloat(item.purchasePrice);
      
      await storage.updateInventory(id, {
        status: 'sold',
        soldToFci: true,
        salePrice,
        profitMargin: profitMargin.toString(),
      });

      res.json({ message: "Inventory item sold successfully" });
    } catch (error) {
      console.error("Error selling inventory:", error);
      res.status(500).json({ message: "Failed to sell inventory item" });
    }
  });

  // Verification routes
  app.post('/api/verifications', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || user.role !== 'farmer') {
        return res.status(403).json({ message: "Only farmers can submit verifications" });
      }

      const verificationData = insertVerificationSchema.parse({
        ...req.body,
        userId,
      });

      const verification = await storage.createVerification(verificationData);
      res.json(verification);
    } catch (error) {
      console.error("Error creating verification:", error);
      res.status(400).json({ message: "Invalid verification data" });
    }
  });

  app.get('/api/verifications/pending', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const verifications = await storage.getPendingVerifications();
      res.json(verifications);
    } catch (error) {
      console.error("Error fetching pending verifications:", error);
      res.status(500).json({ message: "Failed to fetch verifications" });
    }
  });

  app.patch('/api/verifications/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const { id } = req.params;
      const { status } = req.body;
      
      await storage.updateVerificationStatus(id, status, userId);
      res.json({ message: "Verification status updated successfully" });
    } catch (error) {
      console.error("Error updating verification:", error);
      res.status(500).json({ message: "Failed to update verification" });
    }
  });

  // Stats routes
  app.get('/api/stats/farmer', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || user.role !== 'farmer') {
        return res.status(403).json({ message: "Farmer access required" });
      }

      const stats = await storage.getFarmerStats(userId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching farmer stats:", error);
      res.status(500).json({ message: "Failed to fetch farmer stats" });
    }
  });

  app.get('/api/stats/admin', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const stats = await storage.getAdminStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching admin stats:", error);
      res.status(500).json({ message: "Failed to fetch admin stats" });
    }
  });

  app.get('/api/stats/fci', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || user.role !== 'fci') {
        return res.status(403).json({ message: "FCI access required" });
      }

      const stats = await storage.getFciStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching FCI stats:", error);
      res.status(500).json({ message: "Failed to fetch FCI stats" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
