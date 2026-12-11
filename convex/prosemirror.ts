import { components } from "./_generated/api";
import { ProsemirrorSync } from "@convex-dev/prosemirror-sync";
import { getAuthUserId } from "@convex-dev/auth/server";
import { DataModel, Id } from "./_generated/dataModel";
import { GenericQueryCtx, GenericMutationCtx } from "convex/server";

const prosemirrorSync = new ProsemirrorSync(components.prosemirrorSync);
const OWNER_EMAIL = "rayanrahman300@gmail.com";
const OWNER_USER_ID = process.env.INKWELL_OWNER_USER_ID;

async function checkPermissions(
  ctx: GenericQueryCtx<DataModel> | GenericMutationCtx<DataModel>,
  documentId: string,
  write = false
) {
  const userId = await getAuthUserId(ctx);
  if (!userId) {
    throw new Error("Not authenticated");
  }

  const document = await ctx.db.get(documentId as Id<"documents">);
  if (!document) {
    throw new Error("Document not found");
  }

  // Type guard to ensure we have a documents table entry
  if (!("isPublic" in document) || !("createdBy" in document)) {
    throw new Error("Invalid document type");
  }

  const user = await ctx.db.get(userId);
  const isOwner =
    Boolean(OWNER_USER_ID) &&
    userId === OWNER_USER_ID &&
    user?.email?.toLowerCase() === OWNER_EMAIL;
  const canView =
    document.createdBy === userId ||
    (document.isPublic
      ? !document.hiddenFrom?.includes(userId)
      : document.sharedWith?.includes(userId));
  if (!canView) {
    throw new Error("Not authorized to access this document");
  }
  if (document.isLocked) {
    const unlock = await ctx.db
      .query("documentUnlocks")
      .withIndex("by_user_document", (q) =>
        q.eq("userId", userId).eq("documentId", document._id),
      )
      .first();
    if (!unlock || unlock.expiresAt <= Date.now()) {
      throw new Error("Document is locked");
    }
  }
  const canEdit = document.isPublic
    ? isOwner || document.editors?.includes(userId)
    : document.createdBy === userId || document.editors?.includes(userId);
  if (write && !canEdit) throw new Error("Not authorized to edit this document");
}

export const {
  getSnapshot,
  submitSnapshot,
  latestVersion,
  getSteps,
  submitSteps,
} = prosemirrorSync.syncApi<DataModel>({
  checkRead: (ctx, id) => checkPermissions(ctx, id),
  checkWrite: (ctx, id) => checkPermissions(ctx, id, true),
  onSnapshot: async (ctx, id, snapshot, version) => {
    // Update the document's last modified time when content changes
    const document = await ctx.db.get(id as Id<"documents">);
    if (document) {
      await ctx.db.patch(id as Id<"documents">, {
        lastModified: Date.now(),
      });
    }
  },
});
