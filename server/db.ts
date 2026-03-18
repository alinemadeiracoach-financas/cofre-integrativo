import { eq, and, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, ebooks, purchases, annotations, activities, activityResponses, readingProgress, favorites, readingLists, readingListItems, reviews, downloadedEbooks, notifications } from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// E-books functions
export async function createEbook(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(ebooks).values(data);
  return (result as any).insertId;
}

export async function getEbooksByUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(ebooks).where(eq(ebooks.userId, userId));
}

export async function getPublishedEbooks() {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(ebooks).where(eq(ebooks.published, 1));
}

export async function getEbookById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(ebooks).where(eq(ebooks.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateEbook(id: number, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(ebooks).set(data).where(eq(ebooks.id, id));
}

export async function deleteEbook(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(ebooks).where(eq(ebooks.id, id));
}

// Purchases functions
export async function createPurchase(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(purchases).values(data);
  return (result as any).insertId;
}

export async function getUserPurchases(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(purchases).where(eq(purchases.userId, userId));
}

export async function getPurchaseById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(purchases).where(eq(purchases.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updatePurchase(id: number, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(purchases).set(data).where(eq(purchases.id, id));
}

export async function userHasPurchased(userId: number, ebookId: number) {
  const db = await getDb();
  if (!db) return false;
  
  const result = await db.select().from(purchases).where(
    and(eq(purchases.userId, userId), eq(purchases.ebookId, ebookId), eq(purchases.status, "completed"))
  ).limit(1);
  return result.length > 0;
}

// Annotations functions
export async function createAnnotation(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(annotations).values(data);
  return (result as any).insertId;
}

export async function getAnnotations(userId: number, ebookId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(annotations).where(
    and(eq(annotations.userId, userId), eq(annotations.ebookId, ebookId))
  );
}

export async function deleteAnnotation(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(annotations).where(eq(annotations.id, id));
}

// Activities functions
export async function getActivitiesByEbook(ebookId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(activities).where(eq(activities.ebookId, ebookId));
}

export async function getActivityById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(activities).where(eq(activities.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createActivity(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(activities).values(data);
  return (result as any).insertId;
}

export async function updateActivity(id: number, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(activities).set(data).where(eq(activities.id, id));
}

export async function deleteActivity(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(activities).where(eq(activities.id, id));
}

// Activity Responses functions
export async function createActivityResponse(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(activityResponses).values(data);
  return (result as any).insertId;
}

export async function getUserActivityResponses(userId: number, activityId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(activityResponses).where(
    and(eq(activityResponses.userId, userId), eq(activityResponses.activityId, activityId))
  );
}

export async function updateActivityResponse(id: number, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(activityResponses).set(data).where(eq(activityResponses.id, id));
}

// Reading Progress functions
export async function getReadingProgress(userId: number, ebookId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(readingProgress).where(
    and(eq(readingProgress.userId, userId), eq(readingProgress.ebookId, ebookId))
  ).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateReadingProgress(userId: number, ebookId: number, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const existing = await getReadingProgress(userId, ebookId);
  if (existing) {
    await db.update(readingProgress).set(data).where(
      and(eq(readingProgress.userId, userId), eq(readingProgress.ebookId, ebookId))
    );
  } else {
    await db.insert(readingProgress).values({
      userId,
      ebookId,
      ...data,
    });
  }
}


// Favorites functions
export async function toggleFavorite(userId: number, ebookId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const existing = await db.select().from(favorites).where(
    and(eq(favorites.userId, userId), eq(favorites.ebookId, ebookId))
  ).limit(1);
  
  if (existing.length > 0) {
    await db.delete(favorites).where(
      and(eq(favorites.userId, userId), eq(favorites.ebookId, ebookId))
    );
    return false; // removed from favorites
  } else {
    await db.insert(favorites).values({ userId, ebookId });
    return true; // added to favorites
  }
}

export async function isFavorite(userId: number, ebookId: number) {
  const db = await getDb();
  if (!db) return false;
  
  const result = await db.select().from(favorites).where(
    and(eq(favorites.userId, userId), eq(favorites.ebookId, ebookId))
  ).limit(1);
  
  return result.length > 0;
}

export async function getUserFavorites(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(favorites).where(eq(favorites.userId, userId));
}

// Reading Lists functions
export async function createReadingList(userId: number, name: string, description?: string, color?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(readingLists).values({
    userId,
    name,
    description,
    color,
  });
  return (result as any).insertId;
}

export async function getUserReadingLists(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(readingLists).where(eq(readingLists.userId, userId));
}

export async function updateReadingList(id: number, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(readingLists).set(data).where(eq(readingLists.id, id));
}

export async function deleteReadingList(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Delete all items in the list first
  await db.delete(readingListItems).where(eq(readingListItems.listId, id));
  // Then delete the list
  await db.delete(readingLists).where(eq(readingLists.id, id));
}

// Reading List Items functions
export async function addToReadingList(listId: number, ebookId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Check if already in list
  const existing = await db.select().from(readingListItems).where(
    and(eq(readingListItems.listId, listId), eq(readingListItems.ebookId, ebookId))
  ).limit(1);
  
  if (existing.length > 0) {
    return; // Already in list
  }
  
  // Get the highest position
  const lastItem = await db.select().from(readingListItems)
    .where(eq(readingListItems.listId, listId))
    .orderBy(desc(readingListItems.position))
    .limit(1);
  
  const position = lastItem.length > 0 ? (lastItem[0].position || 0) + 1 : 0;
  
  await db.insert(readingListItems).values({
    listId,
    ebookId,
    position,
  });
}

export async function removeFromReadingList(listId: number, ebookId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(readingListItems).where(
    and(eq(readingListItems.listId, listId), eq(readingListItems.ebookId, ebookId))
  );
}

export async function getReadingListItems(listId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(readingListItems).where(eq(readingListItems.listId, listId));
}


// Reviews functions
export async function createReview(userId: number, ebookId: number, rating: number, comment?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(reviews).values({
    userId,
    ebookId,
    rating,
    comment,
  });
  return (result as any).insertId;
}

export async function getEbookReviews(ebookId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(reviews).where(eq(reviews.ebookId, ebookId)).orderBy(desc(reviews.createdAt));
}

export async function getUserReview(userId: number, ebookId: number) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.select().from(reviews).where(
    and(eq(reviews.userId, userId), eq(reviews.ebookId, ebookId))
  ).limit(1);
  
  return result[0] || null;
}

export async function updateReview(id: number, rating: number, comment?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(reviews).set({ rating, comment }).where(eq(reviews.id, id));
}

export async function getEbookAverageRating(ebookId: number) {
  const db = await getDb();
  if (!db) return 0;
  
  const result = await db.select().from(reviews).where(eq(reviews.ebookId, ebookId));
  if (result.length === 0) return 0;
  
  const sum = result.reduce((acc, r) => acc + r.rating, 0);
  return Math.round((sum / result.length) * 10) / 10;
}

// Downloaded E-books functions
export async function addDownloadedEbook(userId: number, ebookId: number, localPath: string, fileSize: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(downloadedEbooks).values({
    userId,
    ebookId,
    localPath,
    fileSize,
  });
  return (result as any).insertId;
}

export async function getUserDownloadedEbooks(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(downloadedEbooks).where(eq(downloadedEbooks.userId, userId));
}

export async function isEbookDownloaded(userId: number, ebookId: number) {
  const db = await getDb();
  if (!db) return false;
  
  const result = await db.select().from(downloadedEbooks).where(
    and(eq(downloadedEbooks.userId, userId), eq(downloadedEbooks.ebookId, ebookId))
  ).limit(1);
  
  return result.length > 0;
}

export async function removeDownloadedEbook(userId: number, ebookId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(downloadedEbooks).where(
    and(eq(downloadedEbooks.userId, userId), eq(downloadedEbooks.ebookId, ebookId))
  );
}

export async function updateDownloadAccessTime(userId: number, ebookId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(downloadedEbooks).set({ lastAccessedAt: new Date() }).where(
    and(eq(downloadedEbooks.userId, userId), eq(downloadedEbooks.ebookId, ebookId))
  );
}


// Notifications functions
export async function createNotification(data: {
  userId: number;
  type: "sale" | "activity" | "payment" | "system";
  title: string;
  message: string;
  data?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(notifications).values(data);
  return (result as any).insertId;
}

export async function getNotificationsByUser(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db
    .select()
    .from(notifications)
    .where(eq(notifications.userId, userId))
    .orderBy(desc(notifications.createdAt));
}

export async function markNotificationAsRead(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db
    .update(notifications)
    .set({ read: 1 })
    .where(eq(notifications.id, id));
}

export async function deleteNotification(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.delete(notifications).where(eq(notifications.id, id));
}

export async function getUnreadNotificationCount(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db
    .select({ count: db.selectDistinct().from(notifications).where(and(
      eq(notifications.userId, userId),
      eq(notifications.read, 0)
    )) })
    .from(notifications)
    .where(and(
      eq(notifications.userId, userId),
      eq(notifications.read, 0)
    ));

  return result.length;
}


// Settings functions
export async function getSettings() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // For now, return default settings
  // In production, you would fetch from a settings table
  return {
    id: 1,
    appName: "E-book Reader",
    appDescription: "Plataforma de leitura de e-books com anotações e atividades interativas",
    adminEmail: "admin@ebook-reader.com",
    notificationEmailOnSale: true,
    notificationEmailOnActivity: true,
    notificationEmailOnPayment: true,
    enableUserRegistration: true,
    enableSocialSharing: true,
    enableOfflineMode: true,
    primaryColor: "#0a7ea4",
    secondaryColor: "#ff8c42",
    maxUploadSize: 100,
    maintenanceMode: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

export async function updateSettings(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // For now, just log the update
  // In production, you would update a settings table
  console.log("[Settings] Updated:", data);
  return { success: true };
}


// 2FA Functions
export async function createTwoFactorAuth(userId: number, secret: string, backupCodes: string[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(require("../drizzle/schema").twoFactorAuth).values({
    userId,
    secret,
    backupCodes: JSON.stringify(backupCodes),
    enabled: 0,
  });
  return (result as any).insertId;
}

export async function getTwoFactorAuth(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db
    .select()
    .from(require("../drizzle/schema").twoFactorAuth)
    .where(eq(require("../drizzle/schema").twoFactorAuth.userId, userId));
}

export async function enableTwoFactorAuth(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db
    .update(require("../drizzle/schema").twoFactorAuth)
    .set({ enabled: 1 })
    .where(eq(require("../drizzle/schema").twoFactorAuth.userId, userId));
}

export async function disableTwoFactorAuth(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db
    .update(require("../drizzle/schema").twoFactorAuth)
    .set({ enabled: 0 })
    .where(eq(require("../drizzle/schema").twoFactorAuth.userId, userId));
}

// Coupon Functions
export async function createCoupon(data: {
  code: string;
  description?: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  maxUses?: number;
  minPurchaseAmount?: number;
  maxDiscountAmount?: number;
  validFrom: Date;
  validUntil: Date;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(require("../drizzle/schema").coupons).values(data);
  return (result as any).insertId;
}

export async function getCoupons(active?: boolean) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  let query = db.select().from(require("../drizzle/schema").coupons);
  
  if (active !== undefined) {
    query = query.where(eq(require("../drizzle/schema").coupons.active, active ? 1 : 0));
  }

  return query.orderBy(desc(require("../drizzle/schema").coupons.createdAt));
}

export async function getCouponByCode(code: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db
    .select()
    .from(require("../drizzle/schema").coupons)
    .where(eq(require("../drizzle/schema").coupons.code, code.toUpperCase()));

  return result[0] || null;
}

export async function updateCoupon(id: number, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db
    .update(require("../drizzle/schema").coupons)
    .set(data)
    .where(eq(require("../drizzle/schema").coupons.id, id));
}

export async function deleteCoupon(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db
    .delete(require("../drizzle/schema").coupons)
    .where(eq(require("../drizzle/schema").coupons.id, id));
}

export async function useCoupon(couponId: number, userId: number, discountAmount: number, purchaseId?: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Record usage
  await db.insert(require("../drizzle/schema").couponUsage).values({
    couponId,
    userId,
    purchaseId,
    discountAmount,
  });

  // Increment usage count
  await db
    .update(require("../drizzle/schema").coupons)
    .set({ currentUses: require("drizzle-orm").sql`currentUses + 1` })
    .where(eq(require("../drizzle/schema").coupons.id, couponId));
}

export async function getCouponUsageReport(couponId?: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  let query = db
    .select()
    .from(require("../drizzle/schema").couponUsage);

  if (couponId) {
    query = query.where(eq(require("../drizzle/schema").couponUsage.couponId, couponId));
  }

  return query.orderBy(desc(require("../drizzle/schema").couponUsage.usedAt));
}
