import { eq, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, ebooks, purchases, annotations, activities, activityResponses, readingProgress } from "../drizzle/schema";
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
