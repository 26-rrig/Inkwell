import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const get = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return null;
    }

    const settings = await ctx.db
      .query("userSettings")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .first();

    return settings || {
      textSize: "medium",
      boldText: false,
      highContrast: false,
      reducedMotion: false,
      theme: "light",
      fontFamily: "mono",
    };
  },
});

export const update = mutation({
  args: {
    textSize: v.optional(v.union(v.literal("small"), v.literal("medium"), v.literal("large"), v.literal("extra-large"))),
    boldText: v.optional(v.boolean()),
    highContrast: v.optional(v.boolean()),
    reducedMotion: v.optional(v.boolean()),
    theme: v.optional(v.union(v.literal("light"), v.literal("dark"), v.literal("system"))),
    fontFamily: v.optional(v.union(v.literal("mono"), v.literal("sans"), v.literal("serif"))),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const existingSettings = await ctx.db
      .query("userSettings")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .first();

    const updates = Object.fromEntries(
      Object.entries(args).filter(([_, value]) => value !== undefined)
    );

    if (existingSettings) {
      await ctx.db.patch(existingSettings._id, updates);
    } else {
      await ctx.db.insert("userSettings", {
        userId,
        textSize: "medium",
        boldText: false,
        highContrast: false,
        reducedMotion: false,
        theme: "light",
        fontFamily: "mono",
        ...updates,
      });
    }
  },
});
