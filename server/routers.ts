import { z } from "zod";
import { COOKIE_NAME } from "../shared/const.js";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import * as db from "./db";
import { generatePresignedUrl } from "./services/s3-upload.js";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // E-books routes
  ebooks: router({
    // Get all published e-books (public)
    list: publicProcedure.query(() => db.getPublishedEbooks()),

    // Get e-books by current user (protected)
    myEbooks: protectedProcedure.query(({ ctx }) =>
      db.getEbooksByUser(ctx.user.id)
    ),

    // Get single e-book details
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(({ input }) => db.getEbookById(input.id)),

    // Create new e-book (protected)
    create: protectedProcedure
      .input(z.object({
        title: z.string().min(1).max(255),
        description: z.string().optional(),
        author: z.string().min(1).max(255),
        category: z.string().min(1).max(100),
        price: z.number().int().positive(),
        coverImageUrl: z.string().url().optional(),
        fileUrl: z.string().url(),
        fileType: z.enum(["pdf", "epub"]),
        pages: z.number().int().positive().optional(),
        language: z.string().default("pt-BR"),
      }))
      .mutation(({ ctx, input }) =>
        db.createEbook({
          userId: ctx.user.id,
          ...input,
        })
      ),

    // Update e-book (protected, only author)
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().min(1).max(255).optional(),
        description: z.string().optional(),
        price: z.number().int().positive().optional(),
        coverImageUrl: z.string().url().optional(),
        published: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const ebook = await db.getEbookById(input.id);
        if (!ebook || ebook.userId !== ctx.user.id) {
          throw new Error("Unauthorized");
        }
        const { id, ...updateData } = input;
        await db.updateEbook(id, updateData);
      }),

    // Generate presigned URL for file upload
    generateUploadUrl: protectedProcedure
      .input(z.object({
        fileName: z.string().min(1),
        fileType: z.enum(["pdf", "epub"]),
      }))
      .mutation(async ({ input }) => {
        try {
          const url = await generatePresignedUrl(input.fileName);
          return { url };
        } catch (error) {
          throw new Error(`Failed to generate upload URL: ${error instanceof Error ? error.message : "Unknown error"}`);
        }
      }),

    // Search e-books with filters
    search: publicProcedure
      .input(z.object({
        query: z.string().optional(),
        genres: z.array(z.string()).optional(),
        author: z.string().optional(),
        minPrice: z.number().optional(),
        maxPrice: z.number().optional(),
      }))
      .query(async ({ input }) => {
        const ebooks = await db.getPublishedEbooks();
        
        return ebooks.filter((ebook) => {
          // Filter by query (title or description)
          if (input.query) {
            const query = input.query.toLowerCase();
            const matchesQuery =
              ebook.title.toLowerCase().includes(query) ||
              (ebook.description?.toLowerCase().includes(query) ?? false);
            if (!matchesQuery) return false;
          }

          // Filter by author
          if (input.author) {
            const authorMatch = ebook.author
              .toLowerCase()
              .includes(input.author.toLowerCase());
            if (!authorMatch) return false;
          }

          // Filter by genres
          if (input.genres && input.genres.length > 0) {
            const genreMatch = input.genres.some(
              (genre) => ebook.category?.toLowerCase() === genre.toLowerCase()
            );
            if (!genreMatch) return false;
          }

          // Filter by price range
          if (input.minPrice !== undefined && ebook.price < input.minPrice) {
            return false;
          }
          if (input.maxPrice !== undefined && ebook.price > input.maxPrice) {
            return false;
          }

          return true;
        });
      }),

    // Delete e-book (protected, only author)
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const ebook = await db.getEbookById(input.id);
        if (!ebook || ebook.userId !== ctx.user.id) {
          throw new Error("Unauthorized");
        }
        await db.deleteEbook(input.id);
      }),
  }),

  // Purchases routes
  purchases: router({
    // Get user's purchases (protected)
    list: protectedProcedure.query(({ ctx }) =>
      db.getUserPurchases(ctx.user.id)
    ),

    // Check if user has purchased an e-book
    hasPurchased: protectedProcedure
      .input(z.object({ ebookId: z.number() }))
      .query(({ ctx, input }) =>
        db.userHasPurchased(ctx.user.id, input.ebookId)
      ),

    // Create purchase (protected)
    create: protectedProcedure
      .input(z.object({
        ebookId: z.number(),
        price: z.number().int().positive(),
        paymentMethod: z.enum(["pagseguro", "mercadopago"]),
        transactionId: z.string(),
      }))
      .mutation(({ ctx, input }) =>
        db.createPurchase({
          userId: ctx.user.id,
          ...input,
          status: "completed",
        })
      ),

    // Update purchase status (protected)
    updateStatus: protectedProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(["pending", "completed", "failed", "refunded"]),
      }))
      .mutation(({ input }) =>
        db.updatePurchase(input.id, { status: input.status })
      ),
  }),

  // Annotations routes
  annotations: router({
    // Get annotations for a specific e-book (protected)
    list: protectedProcedure
      .input(z.object({ ebookId: z.number() }))
      .query(({ ctx, input }) =>
        db.getAnnotations(ctx.user.id, input.ebookId)
      ),

    // Create annotation (protected)
    create: protectedProcedure
      .input(z.object({
        ebookId: z.number(),
        pageNumber: z.number().int().positive(),
        annotationType: z.enum(["drawing", "text", "note"]),
        content: z.string(),
      }))
      .mutation(({ ctx, input }) =>
        db.createAnnotation({
          userId: ctx.user.id,
          ...input,
        })
      ),

    // Delete annotation (protected)
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(({ input }) =>
        db.deleteAnnotation(input.id)
      ),
  }),

  // Activities routes
  activities: router({
    // Get activities for an e-book (public)
    list: publicProcedure
      .input(z.object({ ebookId: z.number() }))
      .query(({ input }) =>
        db.getActivitiesByEbook(input.ebookId)
      ),

    // Get single activity
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(({ input }) =>
        db.getActivityById(input.id)
      ),

    // Create activity (protected, only e-book author)
    create: protectedProcedure
      .input(z.object({
        ebookId: z.number(),
        title: z.string().min(1).max(255),
        description: z.string().optional(),
        pageNumber: z.number().int().positive(),
        activityType: z.enum(["multiple_choice", "text_input", "essay"]),
        content: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        const ebook = await db.getEbookById(input.ebookId);
        if (!ebook || ebook.userId !== ctx.user.id) {
          throw new Error("Unauthorized");
        }
        return db.createActivity(input);
      }),

    // Update activity (protected, only e-book author)
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().min(1).max(255).optional(),
        description: z.string().optional(),
        content: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const activity = await db.getActivityById(input.id);
        if (!activity) throw new Error("Activity not found");
        
        const ebook = await db.getEbookById(activity.ebookId);
        if (!ebook || ebook.userId !== ctx.user.id) {
          throw new Error("Unauthorized");
        }
        
        const { id, ...updateData } = input;
        await db.updateActivity(id, updateData);
      }),

    // Delete activity (protected, only e-book author)
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const activity = await db.getActivityById(input.id);
        if (!activity) throw new Error("Activity not found");
        
        const ebook = await db.getEbookById(activity.ebookId);
        if (!ebook || ebook.userId !== ctx.user.id) {
          throw new Error("Unauthorized");
        }
        
        await db.deleteActivity(input.id);
      }),
  }),

  // Activity Responses routes
  activityResponses: router({
    // Get user's responses to an activity (protected)
    list: protectedProcedure
      .input(z.object({ activityId: z.number() }))
      .query(({ ctx, input }) =>
        db.getUserActivityResponses(ctx.user.id, input.activityId)
      ),

    // Submit response to activity (protected)
    submit: protectedProcedure
      .input(z.object({
        activityId: z.number(),
        response: z.string(),
      }))
      .mutation(({ ctx, input }) =>
        db.createActivityResponse({
          userId: ctx.user.id,
          ...input,
        })
      ),

    // Update response (protected)
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        response: z.string().optional(),
        isCorrect: z.number().optional(),
        feedback: z.string().optional(),
      }))
      .mutation(({ input }) => {
        const { id, ...updateData } = input;
        return db.updateActivityResponse(id, updateData);
      }),
  }),

  // Reading Progress routes
  readingProgress: router({
    // Get reading progress (protected)
    get: protectedProcedure
      .input(z.object({ ebookId: z.number() }))
      .query(({ ctx, input }) =>
        db.getReadingProgress(ctx.user.id, input.ebookId)
      ),

    // Update reading progress (protected)
    update: protectedProcedure
      .input(z.object({
        ebookId: z.number(),
        currentPage: z.number().int().nonnegative(),
        totalPages: z.number().int().positive(),
        percentageRead: z.number().int().min(0).max(100),
      }))
      .mutation(({ ctx, input }) => {
        const { ebookId, ...progressData } = input;
        return db.updateReadingProgress(ctx.user.id, ebookId, progressData);
      }),
  }),

  // Favorites routes
  favorites: router({
    // Toggle favorite
    toggle: protectedProcedure
      .input(z.object({ ebookId: z.number() }))
      .mutation(({ ctx, input }) =>
        db.toggleFavorite(ctx.user.id, input.ebookId)
      ),

    // Check if favorite
    isFavorite: protectedProcedure
      .input(z.object({ ebookId: z.number() }))
      .query(({ ctx, input }) =>
        db.isFavorite(ctx.user.id, input.ebookId)
      ),

    // Get user favorites
    list: protectedProcedure.query(({ ctx }) =>
      db.getUserFavorites(ctx.user.id)
    ),
  }),

  // Reading Lists routes
  readingLists: router({
    // Create reading list
    create: protectedProcedure
      .input(z.object({
        name: z.string().min(1).max(255),
        description: z.string().optional(),
        color: z.string().regex(/^#[0-9A-F]{6}$/i).optional(),
      }))
      .mutation(({ ctx, input }) =>
        db.createReadingList(ctx.user.id, input.name, input.description, input.color)
      ),

    // Get user reading lists
    list: protectedProcedure.query(({ ctx }) =>
      db.getUserReadingLists(ctx.user.id)
    ),

    // Update reading list
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().min(1).max(255).optional(),
        description: z.string().optional(),
        color: z.string().regex(/^#[0-9A-F]{6}$/i).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { id, ...updateData } = input;
        await db.updateReadingList(id, updateData);
      }),

    // Delete reading list
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(({ input }) =>
        db.deleteReadingList(input.id)
      ),

    // Add e-book to reading list
    addItem: protectedProcedure
      .input(z.object({ listId: z.number(), ebookId: z.number() }))
      .mutation(({ input }) =>
        db.addToReadingList(input.listId, input.ebookId)
      ),

    // Remove e-book from reading list
    removeItem: protectedProcedure
      .input(z.object({ listId: z.number(), ebookId: z.number() }))
      .mutation(({ input }) =>
        db.removeFromReadingList(input.listId, input.ebookId)
      ),

    // Get reading list items
    getItems: protectedProcedure
      .input(z.object({ listId: z.number() }))
      .query(({ input }) =>
        db.getReadingListItems(input.listId)
      ),
  }),

  // Reviews routes
  reviews: router({
    // Get reviews for an e-book
    getByEbook: publicProcedure
      .input(z.object({ ebookId: z.number() }))
      .query(({ input }) => db.getEbookReviews(input.ebookId)),

    // Get user's review for an e-book
    getUserReview: protectedProcedure
      .input(z.object({ ebookId: z.number() }))
      .query(({ input, ctx }) =>
        db.getUserReview(ctx.user.id, input.ebookId)
      ),

    // Get average rating for an e-book
    getAverageRating: publicProcedure
      .input(z.object({ ebookId: z.number() }))
      .query(({ input }) => db.getEbookAverageRating(input.ebookId)),

    // Create or update review
    createOrUpdate: protectedProcedure
      .input(z.object({
        ebookId: z.number(),
        rating: z.number().int().min(1).max(5),
        comment: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const existing = await db.getUserReview(ctx.user.id, input.ebookId);
        if (existing) {
          await db.updateReview(existing.id, input.rating, input.comment);
          return existing;
        }
        const id = await db.createReview(ctx.user.id, input.ebookId, input.rating, input.comment);
        return { id, ...input, userId: ctx.user.id, createdAt: new Date(), updatedAt: new Date() };
      }),
  }),

  // Downloaded E-books routes
  downloads: router({
    // Get user's downloaded e-books
    list: protectedProcedure.query(({ ctx }) =>
      db.getUserDownloadedEbooks(ctx.user.id)
    ),

    // Check if e-book is downloaded
    isDownloaded: protectedProcedure
      .input(z.object({ ebookId: z.number() }))
      .query(({ input, ctx }) =>
        db.isEbookDownloaded(ctx.user.id, input.ebookId)
      ),

    // Add downloaded e-book
    add: protectedProcedure
      .input(z.object({
        ebookId: z.number(),
        localPath: z.string(),
        fileSize: z.number(),
      }))
      .mutation(({ input, ctx }) =>
        db.addDownloadedEbook(ctx.user.id, input.ebookId, input.localPath, input.fileSize)
      ),

    // Remove downloaded e-book
    remove: protectedProcedure
      .input(z.object({ ebookId: z.number() }))
      .mutation(({ input, ctx }) =>
        db.removeDownloadedEbook(ctx.user.id, input.ebookId)
      ),

    // Update access time
    updateAccessTime: protectedProcedure
      .input(z.object({ ebookId: z.number() }))
      .mutation(({ input, ctx }) =>
        db.updateDownloadAccessTime(ctx.user.id, input.ebookId)
      ),
  }),

  // Notifications routes
  notifications: router({
    // Get user notifications
    list: protectedProcedure.query(({ ctx }) =>
      db.getNotificationsByUser(ctx.user.id)
    ),

    // Mark as read
    markAsRead: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(({ input }) => db.markNotificationAsRead(input.id)),

    // Delete notification
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(({ input }) => db.deleteNotification(input.id)),

    // Get unread count
    unreadCount: protectedProcedure.query(({ ctx }) =>
      db.getUnreadNotificationCount(ctx.user.id)
    ),
  }),
});

export type AppRouter = typeof appRouter;
