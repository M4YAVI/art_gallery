import { v } from "convex/values";
import { query, mutation, action } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

// Helper function to check if user is admin
async function requireAdmin(ctx: any) {
  const userId = await getAuthUserId(ctx);
  if (!userId) {
    throw new Error("Not authenticated");
  }
  const user = await ctx.db.get(userId);
  if (!user || user.email !== "sangeethreddychejerla@gmail.com") {
    throw new Error("Admin access required");
  }
  return { userId, user };
}

// Generate upload URL (admin only)
export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    return await ctx.storage.generateUploadUrl();
  },
});

// Generate AI title for image
export const generateImageTitle = action({
  args: {
    storageId: v.id("_storage"),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    
    // Use the built-in OpenAI to generate artistic titles
    const openai = new (await import("openai")).default({
      baseURL: process.env.CONVEX_OPENAI_BASE_URL,
      apiKey: process.env.CONVEX_OPENAI_API_KEY,
    });

    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4.1-nano",
        messages: [
          {
            role: "user",
            content: "Generate a short, artistic, emotional, and aesthetic title for an artwork. The title should be 2-4 words, evoke feeling, and sound like it belongs in an art gallery. Examples: 'Whispers of Dawn', 'Silent Reverie', 'Ethereal Bloom', 'Midnight Solitude'. Just return the title, nothing else."
          }
        ],
        max_tokens: 20,
      });

      return response.choices[0]?.message?.content?.trim() || "Untitled Artwork";
    } catch (error) {
      console.error("AI title generation failed:", error);
      return "Untitled Artwork";
    }
  },
});

// Upload image (admin only)
export const uploadImage = mutation({
  args: {
    storageId: v.id("_storage"),
    title: v.string(),
    customTitle: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { userId } = await requireAdmin(ctx);
    
    const now = new Date();
    const uploadDate = now.getTime();
    const month = now.getMonth() + 1; // 1-12
    const year = now.getFullYear();

    return await ctx.db.insert("images", {
      title: args.title,
      customTitle: args.customTitle,
      storageId: args.storageId,
      uploadedBy: userId,
      uploadDate,
      month,
      year,
      isDeleted: false,
    });
  },
});

// Get all images for gallery
export const getImages = query({
  args: {
    year: v.optional(v.number()),
    month: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    let images;
    
    if (args.year && args.month) {
      images = await ctx.db
        .query("images")
        .withIndex("by_year_month", (q) => 
          q.eq("year", args.year!).eq("month", args.month!)
        )
        .filter((q) => q.neq(q.field("isDeleted"), true))
        .order("desc")
        .collect();
    } else if (args.year) {
      images = await ctx.db
        .query("images")
        .withIndex("by_year", (q) => q.eq("year", args.year!))
        .filter((q) => q.neq(q.field("isDeleted"), true))
        .order("desc")
        .collect();
    } else {
      images = await ctx.db
        .query("images")
        .filter((q) => q.neq(q.field("isDeleted"), true))
        .order("desc")
        .collect();
    }

    return Promise.all(
      images.map(async (image) => ({
        ...image,
        url: await ctx.storage.getUrl(image.storageId),
      }))
    );
  },
});

// Get single image
export const getImage = query({
  args: { id: v.id("images") },
  handler: async (ctx, args) => {
    const image = await ctx.db.get(args.id);
    if (!image || image.isDeleted) {
      return null;
    }

    return {
      ...image,
      url: await ctx.storage.getUrl(image.storageId),
    };
  },
});

// Get available years and months
export const getAvailableYearsAndMonths = query({
  args: {},
  handler: async (ctx) => {
    const images = await ctx.db
      .query("images")
      .filter((q) => q.neq(q.field("isDeleted"), true))
      .collect();

    const yearMonthMap = new Map<number, Set<number>>();
    
    images.forEach((image) => {
      if (!yearMonthMap.has(image.year)) {
        yearMonthMap.set(image.year, new Set());
      }
      yearMonthMap.get(image.year)!.add(image.month);
    });

    const result: { year: number; months: number[] }[] = [];
    for (const [year, monthsSet] of yearMonthMap) {
      result.push({
        year,
        months: Array.from(monthsSet).sort((a, b) => a - b),
      });
    }

    return result.sort((a, b) => b.year - a.year);
  },
});

// Delete image (admin only)
export const deleteImage = mutation({
  args: { id: v.id("images") },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    
    const image = await ctx.db.get(args.id);
    if (!image) {
      throw new Error("Image not found");
    }

    await ctx.db.patch(args.id, { isDeleted: true });
    return true;
  },
});

// Update image title (admin only)
export const updateImageTitle = mutation({
  args: {
    id: v.id("images"),
    customTitle: v.string(),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    
    await ctx.db.patch(args.id, {
      customTitle: args.customTitle,
    });
    return true;
  },
});
