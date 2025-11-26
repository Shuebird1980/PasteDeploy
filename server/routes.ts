import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import {
  insertDatasetSchema,
  insertShareSchema,
  insertRequestSchema,
  insertLedgerSchema,
} from "@shared/schema";
import { fromZodError } from "zod-validation-error";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup Replit Auth
  await setupAuth(app);

  // Auth routes
  app.get("/api/auth/user", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Dashboard KPIs
  app.get("/api/dashboard/kpis", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const kpis = await storage.getDashboardKPIs(userId);
      res.json(kpis);
    } catch (error) {
      console.error("Error fetching KPIs:", error);
      res.status(500).json({ message: "Failed to fetch dashboard KPIs" });
    }
  });

  // Dataset routes
  app.get("/api/datasets", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const datasets = await storage.getDatasets(userId);
      res.json(datasets);
    } catch (error) {
      console.error("Error fetching datasets:", error);
      res.status(500).json({ message: "Failed to fetch datasets" });
    }
  });

  app.post("/api/datasets", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const result = insertDatasetSchema.safeParse(req.body);
      
      if (!result.success) {
        const error = fromZodError(result.error);
        return res.status(400).json({ message: error.message });
      }

      const dataset = await storage.createDataset({
        ...result.data,
        userId,
      });
      res.status(201).json(dataset);
    } catch (error) {
      console.error("Error creating dataset:", error);
      res.status(500).json({ message: "Failed to create dataset" });
    }
  });

  // Share routes
  app.get("/api/shares", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const shares = await storage.getShares(userId);
      res.json(shares);
    } catch (error) {
      console.error("Error fetching shares:", error);
      res.status(500).json({ message: "Failed to fetch shares" });
    }
  });

  app.post("/api/shares", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const result = insertShareSchema.safeParse(req.body);
      
      if (!result.success) {
        const error = fromZodError(result.error);
        return res.status(400).json({ message: error.message });
      }

      const share = await storage.createShare({
        ...result.data,
        userId,
      });
      res.status(201).json(share);
    } catch (error) {
      console.error("Error creating share:", error);
      res.status(500).json({ message: "Failed to create share" });
    }
  });

  app.patch("/api/shares/:id", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const share = await storage.updateShare(id, req.body);
      
      if (!share) {
        return res.status(404).json({ message: "Share not found" });
      }
      
      res.json(share);
    } catch (error) {
      console.error("Error updating share:", error);
      res.status(500).json({ message: "Failed to update share" });
    }
  });

  // Request routes
  app.get("/api/requests", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const requests = await storage.getRequests(userId);
      res.json(requests);
    } catch (error) {
      console.error("Error fetching requests:", error);
      res.status(500).json({ message: "Failed to fetch requests" });
    }
  });

  app.post("/api/requests", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const result = insertRequestSchema.safeParse(req.body);
      
      if (!result.success) {
        const error = fromZodError(result.error);
        return res.status(400).json({ message: error.message });
      }

      const request = await storage.createRequest({
        ...result.data,
        userId,
      });
      res.status(201).json(request);
    } catch (error) {
      console.error("Error creating request:", error);
      res.status(500).json({ message: "Failed to create request" });
    }
  });

  app.patch("/api/requests/:id", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const request = await storage.updateRequest(id, req.body);
      
      if (!request) {
        return res.status(404).json({ message: "Request not found" });
      }
      
      res.json(request);
    } catch (error) {
      console.error("Error updating request:", error);
      res.status(500).json({ message: "Failed to update request" });
    }
  });

  // Ledger routes
  app.get("/api/ledger", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const entries = await storage.getLedgerEntries(userId);
      res.json(entries);
    } catch (error) {
      console.error("Error fetching ledger:", error);
      res.status(500).json({ message: "Failed to fetch ledger entries" });
    }
  });

  app.post("/api/ledger", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const result = insertLedgerSchema.safeParse(req.body);
      
      if (!result.success) {
        const error = fromZodError(result.error);
        return res.status(400).json({ message: error.message });
      }

      const entry = await storage.createLedgerEntry({
        ...result.data,
        userId,
      });
      res.status(201).json(entry);
    } catch (error) {
      console.error("Error creating ledger entry:", error);
      res.status(500).json({ message: "Failed to create ledger entry" });
    }
  });

  return httpServer;
}
