import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * E-books table - stores all e-books uploaded by users (authors/publishers)
 */
export const ebooks = mysqlTable("ebooks", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  author: varchar("author", { length: 255 }).notNull(),
  category: varchar("category", { length: 100 }).notNull(),
  price: int("price").notNull(),
  coverImageUrl: text("coverImageUrl"),
  fileUrl: text("fileUrl").notNull(),
  fileType: varchar("fileType", { length: 10 }).notNull(),
  pages: int("pages"),
  language: varchar("language", { length: 10 }).default("pt-BR").notNull(),
  published: int("published").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Ebook = typeof ebooks.$inferSelect;
export type InsertEbook = typeof ebooks.$inferInsert;

/**
 * Purchases table - tracks which users have purchased which e-books
 */
export const purchases = mysqlTable("purchases", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  ebookId: int("ebookId").notNull(),
  price: int("price").notNull(),
  paymentMethod: varchar("paymentMethod", { length: 50 }).notNull(),
  transactionId: varchar("transactionId", { length: 255 }).notNull(),
  status: mysqlEnum("status", ["pending", "completed", "failed", "refunded"]).default("pending").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Purchase = typeof purchases.$inferSelect;
export type InsertPurchase = typeof purchases.$inferInsert;

/**
 * Annotations table - stores user annotations and notes on blank pages
 */
export const annotations = mysqlTable("annotations", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  ebookId: int("ebookId").notNull(),
  pageNumber: int("pageNumber").notNull(),
  annotationType: varchar("annotationType", { length: 20 }).notNull(),
  content: text("content").notNull(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Annotation = typeof annotations.$inferSelect;
export type InsertAnnotation = typeof annotations.$inferInsert;

/**
 * Activities table - stores interactive activities/questions in e-books
 */
export const activities = mysqlTable("activities", {
  id: int("id").autoincrement().primaryKey(),
  ebookId: int("ebookId").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  pageNumber: int("pageNumber").notNull(),
  activityType: varchar("activityType", { length: 50 }).notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Activity = typeof activities.$inferSelect;
export type InsertActivity = typeof activities.$inferInsert;

/**
 * Activity Responses table - stores user responses to activities
 */
export const activityResponses = mysqlTable("activityResponses", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  activityId: int("activityId").notNull(),
  response: text("response").notNull(),
  isCorrect: int("isCorrect"),
  feedback: text("feedback"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ActivityResponse = typeof activityResponses.$inferSelect;
export type InsertActivityResponse = typeof activityResponses.$inferInsert;

/**
 * Reading Progress table - tracks user's reading progress
 */
export const readingProgress = mysqlTable("readingProgress", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  ebookId: int("ebookId").notNull(),
  currentPage: int("currentPage").default(0).notNull(),
  totalPages: int("totalPages").notNull(),
  percentageRead: int("percentageRead").default(0).notNull(),
  lastReadAt: timestamp("lastReadAt").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ReadingProgress = typeof readingProgress.$inferSelect;
export type InsertReadingProgress = typeof readingProgress.$inferInsert;


/**
 * Favorites table - stores user's favorite e-books
 */
export const favorites = mysqlTable("favorites", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  ebookId: int("ebookId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Favorite = typeof favorites.$inferSelect;
export type InsertFavorite = typeof favorites.$inferInsert;

/**
 * Reading Lists table - stores user's custom reading lists
 */
export const readingLists = mysqlTable("readingLists", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  color: varchar("color", { length: 7 }).default("#0a7ea4").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ReadingList = typeof readingLists.$inferSelect;
export type InsertReadingList = typeof readingLists.$inferInsert;

/**
 * Reading List Items table - stores e-books in reading lists
 */
export const readingListItems = mysqlTable("readingListItems", {
  id: int("id").autoincrement().primaryKey(),
  listId: int("listId").notNull(),
  ebookId: int("ebookId").notNull(),
  position: int("position").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ReadingListItem = typeof readingListItems.$inferSelect;
export type InsertReadingListItem = typeof readingListItems.$inferInsert;


/**
 * Reviews table - stores user reviews and ratings for e-books
 */
export const reviews = mysqlTable("reviews", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  ebookId: int("ebookId").notNull(),
  rating: int("rating").notNull(), // 1-5 stars
  comment: text("comment"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type Review = typeof reviews.$inferSelect;
export type InsertReview = typeof reviews.$inferInsert;

/**
 * Downloaded E-books table - tracks e-books downloaded for offline reading
 */
export const downloadedEbooks = mysqlTable("downloadedEbooks", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  ebookId: int("ebookId").notNull(),
  localPath: text("localPath").notNull(),
  fileSize: int("fileSize").notNull(),
  downloadedAt: timestamp("downloadedAt").defaultNow().notNull(),
  lastAccessedAt: timestamp("lastAccessedAt").defaultNow().notNull(),
});
export type DownloadedEbook = typeof downloadedEbooks.$inferSelect;
export type InsertDownloadedEbook = typeof downloadedEbooks.$inferInsert;

/**
 * Notifications table - stores notifications for admin and users
 */
export const notifications = mysqlTable("notifications", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  type: mysqlEnum("type", ["sale", "activity", "payment", "system"]).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  message: text("message").notNull(),
  read: int("read").default(0).notNull(),
  data: text("data"), // JSON data for notification details
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = typeof notifications.$inferInsert;


/**
 * Two-Factor Authentication table - stores TOTP secrets and backup codes
 */
export const twoFactorAuth = mysqlTable("twoFactorAuth", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  secret: varchar("secret", { length: 255 }).notNull(),
  backupCodes: text("backupCodes").notNull(), // JSON array of backup codes
  enabled: int("enabled").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type TwoFactorAuth = typeof twoFactorAuth.$inferSelect;
export type InsertTwoFactorAuth = typeof twoFactorAuth.$inferInsert;

/**
 * Coupons/Promotions table - stores discount codes and promotions
 */
export const coupons = mysqlTable("coupons", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 50 }).notNull().unique(),
  description: text("description"),
  discountType: mysqlEnum("discountType", ["percentage", "fixed"]).notNull(),
  discountValue: int("discountValue").notNull(), // percentage (0-100) or fixed amount in cents
  maxUses: int("maxUses"), // null = unlimited
  currentUses: int("currentUses").default(0).notNull(),
  minPurchaseAmount: int("minPurchaseAmount"), // minimum purchase in cents
  maxDiscountAmount: int("maxDiscountAmount"), // maximum discount in cents
  validFrom: timestamp("validFrom").notNull(),
  validUntil: timestamp("validUntil").notNull(),
  active: int("active").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type Coupon = typeof coupons.$inferSelect;
export type InsertCoupon = typeof coupons.$inferInsert;

/**
 * Coupon Usage table - tracks when coupons are used
 */
export const couponUsage = mysqlTable("couponUsage", {
  id: int("id").autoincrement().primaryKey(),
  couponId: int("couponId").notNull(),
  userId: int("userId").notNull(),
  purchaseId: int("purchaseId"),
  discountAmount: int("discountAmount").notNull(), // in cents
  usedAt: timestamp("usedAt").defaultNow().notNull(),
});
export type CouponUsage = typeof couponUsage.$inferSelect;
export type InsertCouponUsage = typeof couponUsage.$inferInsert;

/**
 * Journeys table - stores learning journeys/paths
 */
export const journeys = mysqlTable("journeys", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  coverImageUrl: text("coverImageUrl"),
  order: int("order").default(0).notNull(),
  published: int("published").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type Journey = typeof journeys.$inferSelect;
export type InsertJourney = typeof journeys.$inferInsert;

/**
 * Journey E-books table - associates e-books with journeys
 */
export const journeyEbooks = mysqlTable("journeyEbooks", {
  id: int("id").autoincrement().primaryKey(),
  journeyId: int("journeyId").notNull(),
  ebookId: int("ebookId").notNull(),
  order: int("order").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type JourneyEbook = typeof journeyEbooks.$inferSelect;
export type InsertJourneyEbook = typeof journeyEbooks.$inferInsert;

/**
 * Subscription Plans table - stores subscription tiers
 */
export const subscriptionPlans = mysqlTable("subscriptionPlans", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  description: text("description"),
  type: mysqlEnum("type", ["monthly", "lifetime"]).notNull(),
  price: int("price").notNull(), // in cents (e.g., 2990 = R$ 29.90)
  billingCycle: varchar("billingCycle", { length: 20 }), // "monthly" or null for lifetime
  features: text("features").notNull(), // JSON array of features
  active: int("active").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type SubscriptionPlan = typeof subscriptionPlans.$inferSelect;
export type InsertSubscriptionPlan = typeof subscriptionPlans.$inferInsert;

/**
 * User Subscriptions table - tracks active subscriptions
 */
export const userSubscriptions = mysqlTable("userSubscriptions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  planId: int("planId").notNull(),
  status: mysqlEnum("status", ["active", "cancelled", "expired"]).default("active").notNull(),
  startDate: timestamp("startDate").defaultNow().notNull(),
  endDate: timestamp("endDate"),
  autoRenew: int("autoRenew").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type UserSubscription = typeof userSubscriptions.$inferSelect;
export type InsertUserSubscription = typeof userSubscriptions.$inferInsert;
