import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  documents: defineTable({
    title: v.string(),
    isPublic: v.boolean(),
    createdBy: v.id("users"),
    lastModified: v.number(),
    collaborators: v.optional(v.array(v.id("users"))),
    sharedWith: v.optional(v.array(v.id("users"))),
    editors: v.optional(v.array(v.id("users"))),
    hiddenFrom: v.optional(v.array(v.id("users"))),
    pinHash: v.optional(v.string()),
    isLocked: v.optional(v.boolean()),
  })
    .index("by_creator", ["createdBy"])
    .index("by_public", ["isPublic"])
    .searchIndex("search_title", {
      searchField: "title",
      filterFields: ["isPublic", "createdBy"],
    }),
  
  userProfiles: defineTable({
    userId: v.id("users"),
    username: v.string(),
    bio: v.optional(v.string()),
    avatarUrl: v.optional(v.string()),
    theme: v.optional(v.string()),
  })
    .index("by_user", ["userId"])
    .index("by_username", ["username"]),
  
  userSettings: defineTable({
    userId: v.id("users"),
    textSize: v.optional(v.union(v.literal("small"), v.literal("medium"), v.literal("large"), v.literal("extra-large"))),
    boldText: v.optional(v.boolean()),
    screenReader: v.optional(v.boolean()),
    highContrast: v.optional(v.boolean()),
    reducedMotion: v.optional(v.boolean()),
    theme: v.optional(v.union(v.literal("light"), v.literal("dark"), v.literal("system"))),
    fontFamily: v.optional(v.union(v.literal("mono"), v.literal("sans"), v.literal("serif"))),
  })
    .index("by_user", ["userId"]),

  documentUnlocks: defineTable({
    documentId: v.id("documents"),
    userId: v.id("users"),
    expiresAt: v.number(),
  })
    .index("by_user_document", ["userId", "documentId"])
    .index("by_document", ["documentId"]),
  
  friendRequests: defineTable({
    fromUserId: v.id("users"),
    toUserId: v.id("users"),
    status: v.union(v.literal("pending"), v.literal("accepted"), v.literal("rejected")),
    createdAt: v.number(),
  })
    .index("by_to_user", ["toUserId"])
    .index("by_from_user", ["fromUserId"]),
  
  friendships: defineTable({
    user1Id: v.id("users"),
    user2Id: v.id("users"),
    createdAt: v.number(),
  })
    .index("by_user1", ["user1Id"])
    .index("by_user2", ["user2Id"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
