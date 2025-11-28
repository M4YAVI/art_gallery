import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  images: defineTable({
    title: v.string(),
    customTitle: v.optional(v.string()),
    storageId: v.id("_storage"),
    uploadedBy: v.id("users"),
    uploadDate: v.number(),
    month: v.number(), // 1-12
    year: v.number(),
    isDeleted: v.optional(v.boolean()),
  })
    .index("by_year", ["year"])
    .index("by_year_month", ["year", "month"])
    .index("by_upload_date", ["uploadDate"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
