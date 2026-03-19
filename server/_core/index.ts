import "dotenv/config";
import express from "express";
import { createServer } from "http";
import net from "net";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { appRouter } from "../routers";
import { createContext } from "./context";

function isPortAvailable(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

async function startServer() {
  const app = express();
  const server = createServer(app);

  // Enable CORS for all routes - reflect the request origin to support credentials
  app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (origin) {
      res.header("Access-Control-Allow-Origin", origin);
    }
    res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
    res.header(
      "Access-Control-Allow-Headers",
      "Origin, X-Requested-With, Content-Type, Accept, Authorization",
    );
    res.header("Access-Control-Allow-Credentials", "true");

    // Handle preflight requests
    if (req.method === "OPTIONS") {
      res.sendStatus(200);
      return;
    }
    next();
  });

  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  registerOAuthRoutes(app);

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, timestamp: Date.now() });
  });

  // Admin REST endpoints for activities
  app.get("/api/admin/activities", async (req, res) => {
    try {
      const ebookId = req.query.ebookId as string;
      if (!ebookId) {
        return res.status(400).json({ error: "ebookId is required" });
      }
      const db = await require("../db").getDb();
      if (!db) return res.status(500).json({ error: "Database not available" });
      
      const activities = await db
        .select()
        .from(require("../db").activities)
        .where(require("drizzle-orm").eq(require("../db").activities.ebookId, parseInt(ebookId)));
      res.json(activities);
    } catch (error) {
      console.error("Error fetching activities:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/admin/activities", async (req, res) => {
    try {
      const { ebookId, type, question, options, correctAnswer, page } = req.body;
      const db = await require("../db").getDb();
      if (!db) return res.status(500).json({ error: "Database not available" });
      
      const result = await db.insert(require("../db").activities).values({
        ebookId,
        type,
        question,
        options: JSON.stringify(options),
        correctAnswer,
        page,
      });
      res.json({ id: (result as any).insertId });
    } catch (error) {
      console.error("Error creating activity:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.put("/api/admin/activities/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const { type, question, options, correctAnswer, page } = req.body;
      const db = await require("../db").getDb();
      if (!db) return res.status(500).json({ error: "Database not available" });
      
      await db.update(require("../db").activities)
        .set({ type, question, options: JSON.stringify(options), correctAnswer, page })
        .where(require("drizzle-orm").eq(require("../db").activities.id, parseInt(id)));
      res.json({ success: true });
    } catch (error) {
      console.error("Error updating activity:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.delete("/api/admin/activities/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const db = await require("../db").getDb();
      if (!db) return res.status(500).json({ error: "Database not available" });
      
      await db.delete(require("../db").activities)
        .where(require("drizzle-orm").eq(require("../db").activities.id, parseInt(id)));
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting activity:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Admin REST endpoints for notifications
  app.get("/api/admin/notifications", async (req, res) => {
    try {
      const db = await require("../db").getDb();
      if (!db) return res.status(500).json({ error: "Database not available" });
      
      const notifications = await db
        .select()
        .from(require("../db").notifications)
        .orderBy(require("drizzle-orm").desc(require("../db").notifications.createdAt));
      res.json(notifications);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/api/admin/notifications/unread-count", async (req, res) => {
    try {
      const db = await require("../db").getDb();
      if (!db) return res.status(500).json({ error: "Database not available" });
      
      const result = await db
        .select()
        .from(require("../db").notifications)
        .where(require("drizzle-orm").eq(require("../db").notifications.read, 0));
      res.json({ count: result.length });
    } catch (error) {
      console.error("Error fetching unread count:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.put("/api/admin/notifications/:id/read", async (req, res) => {
    try {
      const { id } = req.params;
      const db = await require("../db").getDb();
      if (!db) return res.status(500).json({ error: "Database not available" });
      
      await db.update(require("../db").notifications)
        .set({ read: 1 })
        .where(require("drizzle-orm").eq(require("../db").notifications.id, parseInt(id)));
      res.json({ success: true });
    } catch (error) {
      console.error("Error marking notification as read:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.delete("/api/admin/notifications/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const db = await require("../db").getDb();
      if (!db) return res.status(500).json({ error: "Database not available" });
      
      await db.delete(require("../db").notifications)
        .where(require("drizzle-orm").eq(require("../db").notifications.id, parseInt(id)));
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting notification:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    }),
  );

  const preferredPort = parseInt(process.env.PORT || "3000");
  const port = await findAvailablePort(preferredPort);

  if (port !== preferredPort) {
    console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
  }

  server.listen(port, () => {
    console.log(`[api] server listening on port ${port}`);
  });
}

startServer().catch(console.error);

  // Settings endpoints
  app.get("/api/admin/settings", async (req, res) => {
    try {
      const db = await require("../db").getDb();
      const settings = await require("../db").getSettings();
      res.json(settings);
    } catch (error) {
      console.error("Error fetching settings:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.put("/api/admin/settings", async (req, res) => {
    try {
      const db = await require("../db").getDb();
      const result = await require("../db").updateSettings(req.body);
      res.json(result);
    } catch (error) {
      console.error("Error updating settings:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // 2FA endpoints
  app.get("/api/admin/2fa/status", async (req, res) => {
    try {
      const userId = (req as any).userId;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      const db = await require("../db").getDb();
      const twoFa = await require("../db").getTwoFactorAuth(userId);
      
      if (!twoFa || twoFa.length === 0) {
        return res.json({ enabled: false });
      }

      res.json({
        enabled: twoFa[0].enabled === 1,
        createdAt: twoFa[0].createdAt,
      });
    } catch (error) {
      console.error("Error fetching 2FA status:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/admin/2fa/setup", async (req, res) => {
    try {
      const userId = (req as any).userId;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      const speakeasy = require("speakeasy");
      const QRCode = require("qrcode");

      const secret = speakeasy.generateSecret({
        name: "E-book Reader Admin",
        issuer: "E-book Reader",
        length: 32,
      });

      const qrCode = await QRCode.toDataURL(secret.otpauth_url);
      
      const backupCodes = Array.from({ length: 10 }, () =>
        Math.random().toString(36).substring(2, 10).toUpperCase()
      );

      res.json({
        secret: secret.base32,
        qrCode,
        backupCodes,
      });
    } catch (error) {
      console.error("Error setting up 2FA:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/admin/2fa/verify", async (req, res) => {
    try {
      const userId = (req as any).userId;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      const { code } = req.body;
      if (!code) return res.status(400).json({ error: "Code required" });

      // TODO: Verify TOTP code and save to database
      // For now, just enable 2FA
      const db = await require("../db").getDb();
      await require("../db").enableTwoFactorAuth(userId);

      res.json({ success: true });
    } catch (error) {
      console.error("Error verifying 2FA:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/admin/2fa/disable", async (req, res) => {
    try {
      const userId = (req as any).userId;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      const db = await require("../db").getDb();
      await require("../db").disableTwoFactorAuth(userId);

      res.json({ success: true });
    } catch (error) {
      console.error("Error disabling 2FA:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Coupon endpoints
  app.get("/api/admin/coupons", async (req, res) => {
    try {
      const coupons = await require("../db").getCoupons();
      res.json(coupons);
    } catch (error) {
      console.error("Error fetching coupons:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/admin/coupons", async (req, res) => {
    try {
      const id = await require("../db").createCoupon(req.body);
      res.json({ id, success: true });
    } catch (error) {
      console.error("Error creating coupon:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.put("/api/admin/coupons/:id", async (req, res) => {
    try {
      await require("../db").updateCoupon(parseInt(req.params.id), req.body);
      res.json({ success: true });
    } catch (error) {
      console.error("Error updating coupon:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.delete("/api/admin/coupons/:id", async (req, res) => {
    try {
      await require("../db").deleteCoupon(parseInt(req.params.id));
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting coupon:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/api/admin/coupons/:id/usage", async (req, res) => {
    try {
      const usage = await require("../db").getCouponUsageReport(parseInt(req.params.id));
      res.json(usage);
    } catch (error) {
      console.error("Error fetching coupon usage:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Coupon validation and usage tracking
  app.post("/api/coupons/validate", async (req, res) => {
    try {
      const { code, ebookId, userId } = req.body;

      if (!code || !ebookId || !userId) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      const db = await require("../db").getDb();
      
      // Find coupon by code
      const coupons = await db.query(
        "SELECT * FROM coupons WHERE code = ? AND active = 1",
        [code.toUpperCase()]
      );

      if (!coupons || coupons.length === 0) {
        return res.status(404).json({ error: "Cupom não encontrado" });
      }

      const coupon = coupons[0];

      // Check if coupon is still valid
      const now = new Date();
      if (new Date(coupon.validUntil) < now) {
        return res.status(400).json({ error: "Cupom expirado" });
      }

      if (new Date(coupon.validFrom) > now) {
        return res.status(400).json({ error: "Cupom ainda não está válido" });
      }

      // Check max uses
      if (coupon.maxUses) {
        const usageCount = await db.query(
          "SELECT COUNT(*) as count FROM couponUsage WHERE couponId = ?",
          [coupon.id]
        );
        
        if (usageCount[0].count >= coupon.maxUses) {
          return res.status(400).json({ error: "Cupom atingiu o limite de usos" });
        }
      }

      // Get ebook price to validate minimum purchase
      const ebooks = await db.query(
        "SELECT price FROM ebooks WHERE id = ?",
        [ebookId]
      );

      if (!ebooks || ebooks.length === 0) {
        return res.status(404).json({ error: "E-book não encontrado" });
      }

      const ebookPrice = ebooks[0].price;

      if (coupon.minPurchaseAmount && ebookPrice < coupon.minPurchaseAmount) {
        return res.status(400).json({
          error: `Compra mínima de R$ ${(coupon.minPurchaseAmount / 100).toFixed(2)} necessária`,
        });
      }

      // Calculate discount
      let discount = 0;
      if (coupon.discountType === "percentage") {
        discount = Math.floor((ebookPrice * coupon.discountValue) / 100);
      } else {
        discount = coupon.discountValue * 100;
      }

      if (coupon.maxDiscountAmount) {
        discount = Math.min(discount, coupon.maxDiscountAmount);
      }

      discount = Math.min(discount, ebookPrice);

      // Record coupon usage
      await db.query(
        "INSERT INTO couponUsage (couponId, userId, ebookId, discountAmount, usedAt) VALUES (?, ?, ?, ?, NOW())",
        [coupon.id, userId, ebookId, discount]
      );

      res.json({
        success: true,
        coupon: {
          id: coupon.id,
          code: coupon.code,
          discountType: coupon.discountType,
          discountValue: coupon.discountValue,
          discount,
          finalPrice: Math.max(0, ebookPrice - discount),
        },
      });
    } catch (error) {
      console.error("Error validating coupon:", error);
      res.status(500).json({ error: "Erro ao validar cupom" });
    }
  });

  // Get coupon usage history
  app.get("/api/admin/coupon-history", async (req, res) => {
    try {
      const { couponId, startDate, endDate, page = 1, limit = 20 } = req.query;
      const db = await require("../db").getDb();

      let query = `
        SELECT 
          cu.id,
          cu.couponId,
          c.code,
          cu.userId,
          u.name as userName,
          u.email,
          cu.ebookId,
          e.title as ebookTitle,
          cu.discountAmount,
          cu.usedAt
        FROM couponUsage cu
        JOIN coupons c ON cu.couponId = c.id
        JOIN users u ON cu.userId = u.id
        JOIN ebooks e ON cu.ebookId = e.id
        WHERE 1=1
      `;

      const params = [];

      if (couponId) {
        query += " AND cu.couponId = ?";
        params.push(couponId);
      }

      if (startDate) {
        query += " AND cu.usedAt >= ?";
        params.push(startDate);
      }

      if (endDate) {
        query += " AND cu.usedAt <= ?";
        params.push(endDate);
      }

      query += " ORDER BY cu.usedAt DESC LIMIT ? OFFSET ?";
      params.push(parseInt(limit as string), (parseInt(page as string) - 1) * parseInt(limit as string));

      const history = await db.query(query, params);

      // Get total count
      let countQuery = "SELECT COUNT(*) as total FROM couponUsage cu WHERE 1=1";
      const countParams = [];

      if (couponId) {
        countQuery += " AND cu.couponId = ?";
        countParams.push(couponId);
      }

      if (startDate) {
        countQuery += " AND cu.usedAt >= ?";
        countParams.push(startDate);
      }

      if (endDate) {
        countQuery += " AND cu.usedAt <= ?";
        countParams.push(endDate);
      }

      const countResult = await db.query(countQuery, countParams);
      const total = countResult[0].total;

      res.json({
        data: history,
        pagination: {
          page: parseInt(page as string),
          limit: parseInt(limit as string),
          total,
          pages: Math.ceil(total / parseInt(limit as string)),
        },
      });
    } catch (error) {
      console.error("Error fetching coupon history:", error);
      res.status(500).json({ error: "Erro ao buscar histórico" });
    }
  });
