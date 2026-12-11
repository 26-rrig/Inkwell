import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import { Doc, Id } from "./_generated/dataModel";
import { MutationCtx, QueryCtx } from "./_generated/server";

const OWNER_EMAIL = "rayanrahman300@gmail.com";
const OWNER_USER_ID = process.env.INKWELL_OWNER_USER_ID;
const PIN_UNLOCK_DURATION_MS = 15 * 60 * 1000;
type DocumentContext = QueryCtx | MutationCtx;

async function getUser(ctx: DocumentContext, userId: Id<"users">) {
  return await ctx.db.get(userId);
}

async function isOwner(ctx: DocumentContext, userId: Id<"users">) {
  if (!OWNER_USER_ID || userId !== OWNER_USER_ID) return false;
  const user = await getUser(ctx, userId);
  return user?.email?.toLowerCase() === OWNER_EMAIL;
}

function canView(document: Doc<"documents">, userId: Id<"users">) {
  if (document.createdBy === userId) return true;
  if (document.isPublic) return !document.hiddenFrom?.includes(userId);
  return (
    document.sharedWith?.includes(userId)
  );
}

async function canEdit(ctx: DocumentContext, document: Doc<"documents">, userId: Id<"users">) {
  if (document.isPublic) {
    if (await isOwner(ctx, userId)) return true;
    return document.editors?.includes(userId) ?? false;
  }
  if (document.createdBy === userId) return true;
  return document.editors?.includes(userId) ?? false;
}

async function findUserByEmail(ctx: DocumentContext, email: string) {
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail) return null;
  const users = await ctx.db.query("users").collect();
  return users.find((user) => user.email?.toLowerCase() === normalizedEmail) ?? null;
}

export const canCreatePublic = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    return userId ? await isOwner(ctx, userId) : false;
  },
});

export const create = mutation({
  args: {
    title: v.string(),
    isPublic: v.boolean(),
    pin: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    if (args.isPublic && !(await isOwner(ctx, userId))) {
      throw new Error("Only the Inkwell owner can create public documents");
    }

    let pinHash: string | undefined;
    let isLocked = false;
    if (args.pin?.trim()) {
      pinHash = await hashPin(args.pin);
      isLocked = true;
    }

    return await ctx.db.insert("documents", {
      title: args.title,
      isPublic: args.isPublic,
      createdBy: userId,
      lastModified: Date.now(),
      pinHash,
      isLocked,
    });
  },
});

export const list = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const allDocuments = await ctx.db.query("documents").collect();
    return allDocuments
      .filter((document) => canView(document, userId))
      .map(({ pinHash: _pinHash, sharedWith: _sharedWith, editors: _editors, hiddenFrom: _hiddenFrom, ...document }) => document)
      .sort((a, b) => b.lastModified - a.lastModified);
  },
});

export const get = query({
  args: { id: v.id("documents") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const document = await ctx.db.get(args.id);
    if (!document) return null;
    if (!canView(document, userId)) throw new Error("Not authorized to view this document");

    const canManageSharing = document.isPublic
      ? await isOwner(ctx, userId)
      : document.createdBy === userId;

    return {
      ...document,
      pinHash: undefined,
      sharedWith: canManageSharing ? document.sharedWith : undefined,
      editors: canManageSharing ? document.editors : undefined,
      hiddenFrom: canManageSharing ? document.hiddenFrom : undefined,
      canEdit: await canEdit(ctx, document, userId),
      canManageSharing,
    };
  },
});

export const shareByEmail = mutation({
  args: {
    id: v.id("documents"),
    email: v.string(),
    canEdit: v.boolean(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    const document = await ctx.db.get(args.id);
    if (!document) throw new Error("Document not found");
    const canManageSharing = document.isPublic
      ? await isOwner(ctx, userId)
      : document.createdBy === userId;
    if (!canManageSharing) {
      throw new Error("Not authorized to manage sharing");
    }

    const invitedUser = await findUserByEmail(ctx, args.email);
    if (!invitedUser) throw new Error("No Inkwell account found for that email");
    if (invitedUser._id === userId) throw new Error("You already have access to this document");

    const sharedWith = new Set(document.sharedWith ?? []);
    const editors = new Set(document.editors ?? []);
    sharedWith.add(invitedUser._id);
    if (args.canEdit) {
      editors.add(invitedUser._id);
    } else {
      editors.delete(invitedUser._id);
    }

    await ctx.db.patch(args.id, {
      sharedWith: [...sharedWith],
      editors: [...editors],
      lastModified: Date.now(),
    });
  },
});

export const setHiddenByEmail = mutation({
  args: { id: v.id("documents"), email: v.string(), hidden: v.boolean() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    const document = await ctx.db.get(args.id);
    if (!document?.isPublic) throw new Error("Public document not found");
    if (!(await isOwner(ctx, userId))) throw new Error("Only the Inkwell owner can change public visibility");

    const targetUser = await findUserByEmail(ctx, args.email);
    if (!targetUser) throw new Error("No Inkwell account found for that email");
    if (targetUser._id === userId) throw new Error("You can't hide a public document from yourself");
    const hiddenFrom = new Set(document.hiddenFrom ?? []);
    if (args.hidden) hiddenFrom.add(targetUser._id);
    else hiddenFrom.delete(targetUser._id);
    await ctx.db.patch(args.id, { hiddenFrom: [...hiddenFrom] });
  },
});

export const verifyPin = mutation({
  args: { id: v.id("documents"), pin: v.string() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    const document = await ctx.db.get(args.id);
    if (!document) throw new Error("Document not found");
    if (!canView(document, userId)) throw new Error("Not authorized to access this document");
    if (!document.pinHash) return true;
    const isValid = await verifyPinHash(args.pin, document.pinHash);
    if (!isValid) return false;

    const expiresAt = Date.now() + PIN_UNLOCK_DURATION_MS;
    const existingUnlock = await ctx.db
      .query("documentUnlocks")
      .withIndex("by_user_document", (q) =>
        q.eq("userId", userId).eq("documentId", args.id),
      )
      .first();
    if (existingUnlock) {
      await ctx.db.patch(existingUnlock._id, { expiresAt });
    } else {
      await ctx.db.insert("documentUnlocks", {
        documentId: args.id,
        userId,
        expiresAt,
      });
    }
    return true;
  },
});

export const updatePin = mutation({
  args: {
    id: v.id("documents"),
    currentPin: v.optional(v.string()),
    newPin: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    const document = await ctx.db.get(args.id);
    if (!document) throw new Error("Document not found");
    if (!(await canEdit(ctx, document, userId))) throw new Error("Not authorized to edit this document");
    if (document.pinHash && args.currentPin) {
      if (!(await verifyPinHash(args.currentPin, document.pinHash))) throw new Error("Invalid current PIN");
    }
    const pinHash = args.newPin?.trim() ? await hashPin(args.newPin) : undefined;
    const unlocks = await ctx.db
      .query("documentUnlocks")
      .withIndex("by_document", (q) => q.eq("documentId", args.id))
      .collect();
    await Promise.all(unlocks.map((unlock) => ctx.db.delete(unlock._id)));
    await ctx.db.patch(args.id, {
      pinHash,
      isLocked: Boolean(pinHash),
      lastModified: Date.now(),
    });
  },
});

export const updateTitle = mutation({
  args: { id: v.id("documents"), title: v.string() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    const document = await ctx.db.get(args.id);
    if (!document) throw new Error("Document not found");
    if (!(await canEdit(ctx, document, userId))) throw new Error("Not authorized to edit this document");
    await ctx.db.patch(args.id, { title: args.title, lastModified: Date.now() });
  },
});

export const updateLastModified = mutation({
  args: { id: v.id("documents") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    const document = await ctx.db.get(args.id);
    if (!document || !(await canEdit(ctx, document, userId))) {
      throw new Error("Not authorized to edit this document");
    }
    await ctx.db.patch(args.id, { lastModified: Date.now() });
  },
});

export const search = query({
  args: { query: v.string() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId || !args.query.trim()) return [];
    const results = await ctx.db
      .query("documents")
      .withSearchIndex("search_title", (q) => q.search("title", args.query))
      .collect();
    return results
      .filter((document) => canView(document, userId))
      .map(({ pinHash: _pinHash, sharedWith: _sharedWith, editors: _editors, hiddenFrom: _hiddenFrom, ...document }) => document);
  },
});

export const delete_ = mutation({
  args: { id: v.id("documents") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    const document = await ctx.db.get(args.id);
    if (!document) throw new Error("Document not found");
    const canDelete = document.isPublic
      ? await isOwner(ctx, userId)
      : document.createdBy === userId;
    if (!canDelete) throw new Error("Not authorized to delete this document");
    const unlocks = await ctx.db
      .query("documentUnlocks")
      .withIndex("by_document", (q) => q.eq("documentId", args.id))
      .collect();
    await Promise.all(unlocks.map((unlock) => ctx.db.delete(unlock._id)));
    await ctx.db.delete(args.id);
  },
});

async function hashPin(pin: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(pin + "salt_inkwell_2024");
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

async function verifyPinHash(pin: string, hash: string): Promise<boolean> {
  return (await hashPin(pin)) === hash;
}
