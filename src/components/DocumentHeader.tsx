import { useEffect, useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { toast } from "../lib/toast";

interface DocumentHeaderProps {
  document: {
    _id: Id<"documents">;
    title: string;
    isPublic: boolean;
    createdBy: Id<"users">;
    lastModified: number;
    canEdit: boolean;
    canManageSharing: boolean;
  };
}

export function DocumentHeader({ document }: DocumentHeaderProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(document.title);
  const [shareEmail, setShareEmail] = useState("");
  const [visibilityEmail, setVisibilityEmail] = useState("");
  const [canEdit, setCanEdit] = useState(false);
  const [hideAccount, setHideAccount] = useState(true);
  const [isSavingTitle, setIsSavingTitle] = useState(false);
  const updateTitle = useMutation(api.documents.updateTitle);
  const shareByEmail = useMutation(api.documents.shareByEmail);
  const setHiddenByEmail = useMutation(api.documents.setHiddenByEmail);

  useEffect(() => {
    if (!isEditing) setTitle(document.title);
  }, [document.title, isEditing]);

  const handleSave = async () => {
    if (isSavingTitle) return;
    setIsSavingTitle(true);
    try {
      if (title.trim() && title !== document.title) {
        await updateTitle({ id: document._id, title: title.trim() });
      } else {
        setTitle(document.title);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update document title");
      setTitle(document.title);
    } finally {
      setIsEditing(false);
      setIsSavingTitle(false);
    }
  };

  const handleShare = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      await shareByEmail({ id: document._id, email: shareEmail, canEdit });
      toast.success(`Document shared with ${shareEmail.trim()}`);
      setShareEmail("");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not share document");
    }
  };

  const handleVisibility = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      await setHiddenByEmail({ id: document._id, email: visibilityEmail, hidden: hideAccount });
      toast.success(hideAccount ? "Document hidden from account" : "Document visible to account");
      setVisibilityEmail("");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update visibility");
    }
  };

  return (
    <div className="document-heading flex flex-wrap items-center gap-x-4 gap-y-2">
      {isEditing ? (
        <input
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          onBlur={() => void handleSave()}
          onKeyDown={(event) => {
            if (event.key === "Enter") void handleSave();
            if (event.key === "Escape") {
              setTitle(document.title);
              setIsEditing(false);
            }
          }}
          className="text-xl font-semibold text-gray-900 bg-transparent border-b-2 border-blue-500 outline-none"
          autoFocus
        />
      ) : (
        <h1
          onClick={() => document.canEdit && setIsEditing(true)}
          className={`text-xl font-semibold text-gray-900 ${document.canEdit ? "cursor-pointer hover:text-blue-600" : ""}`}
          title={document.canEdit ? "Click to edit title" : undefined}
        >
          {document.title}
        </h1>
      )}

      <span className={`text-xs px-2 py-1 rounded-full ${
        document.isPublic ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"
      }`}>
        {document.isPublic ? "Public" : "Private"}
      </span>
      <span className="text-sm text-gray-500">
        Updated {new Date(document.lastModified).toLocaleString()}
      </span>

      {document.canManageSharing && (
        <details className="relative">
          <summary className="cursor-pointer rounded-lg border border-gray-200 px-3 py-2 text-sm hover:bg-gray-50">
            Share & access
          </summary>
          <div className="absolute right-0 top-full z-20 mt-2 w-80 rounded-xl border border-gray-200 bg-white p-4 shadow-xl">
            <form onSubmit={(event) => void handleShare(event)} className="space-y-3">
              <label className="block text-sm font-medium text-gray-700" htmlFor="share-email">
                Share with an Inkwell account
              </label>
              <input
                id="share-email"
                type="email"
                required
                value={shareEmail}
                onChange={(event) => setShareEmail(event.target.value)}
                placeholder="name@example.com"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              />
              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={canEdit}
                  onChange={(event) => setCanEdit(event.target.checked)}
                />
                Allow editing
              </label>
              <button className="w-full rounded-lg bg-gray-900 px-3 py-2 text-sm text-white hover:bg-gray-700">
                Share document
              </button>
            </form>

            {document.isPublic && document.createdBy && (
              <form onSubmit={(event) => void handleVisibility(event)} className="mt-4 border-t border-gray-200 pt-4">
                <label className="mb-2 block text-sm font-medium text-gray-700" htmlFor="hide-email">
                  Public document visibility
                </label>
                <input
                  id="hide-email"
                  type="email"
                  required
                  value={visibilityEmail}
                  onChange={(event) => setVisibilityEmail(event.target.value)}
                  placeholder="Account email"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                />
                <label className="my-3 flex items-center gap-2 text-sm text-gray-700">
                  <input
                    type="checkbox"
                    checked={hideAccount}
                    onChange={(event) => setHideAccount(event.target.checked)}
                  />
                  Hide from this account
                </label>
                <button className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm hover:bg-gray-50">
                  Update visibility
                </button>
              </form>
            )}
          </div>
        </details>
      )}
    </div>
  );
}
