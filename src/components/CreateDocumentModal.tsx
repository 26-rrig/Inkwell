import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { toast } from "../lib/toast";

interface CreateDocumentModalProps {
  onClose: () => void;
  onDocumentCreated: (id: Id<"documents">) => void;
}

export function CreateDocumentModal({ onClose, onDocumentCreated }: CreateDocumentModalProps) {
  const [title, setTitle] = useState("");
  const [isPublic, setIsPublic] = useState(false);
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [showPinSection, setShowPinSection] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  
  const createDocument = useMutation(api.documents.create);
  const canCreatePublic = useQuery(api.documents.canCreatePublic);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (showPinSection) {
      if (pin.length < 4) {
        toast.error("PIN must be at least 4 digits");
        return;
      }
      if (pin !== confirmPin) {
        toast.error("PINs do not match");
        return;
      }
    }

    setIsCreating(true);
    try {
      const documentId = await createDocument({
        title: title.trim(),
        isPublic,
        pin: showPinSection && pin ? pin : undefined,
      });
      onDocumentCreated(documentId);
      onClose();
      toast.success("Document created successfully");
    } catch (error) {
      console.error("Failed to create document:", error);
      toast.error(error instanceof Error ? error.message : "Failed to create document");
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Create New Document
        </h2>
        
        <form onSubmit={(event) => void handleSubmit(event)} className="space-y-4">
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
              Document Title
            </label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter document title..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              autoFocus
            />
          </div>

          {canCreatePublic && (
            <div className="flex items-center">
              <input
                id="isPublic"
                type="checkbox"
                checked={isPublic}
                onChange={(e) => setIsPublic(e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="isPublic" className="ml-2 block text-sm text-gray-700">
                Make public (you can manage access after creation)
              </label>
            </div>
          )}

          {/* PIN Protection Section */}
          <div className="border-t pt-4">
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm font-medium text-gray-700">
                PIN Protection
              </label>
              <button
                type="button"
                onClick={() => setShowPinSection(!showPinSection)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  showPinSection ? "bg-blue-600" : "bg-gray-200"
                }`}
                role="switch"
                aria-checked={showPinSection}
                aria-label="Toggle PIN protection"
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    showPinSection ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>
            
            {showPinSection && (
              <div className="space-y-3 bg-gray-50 p-3 rounded-lg">
                <p className="text-xs text-gray-600">
                  Add a PIN to protect this document. You'll need to enter the PIN to access it.
                </p>
                <div>
                  <label htmlFor="pin" className="block text-sm font-medium text-gray-700 mb-1">
                    PIN (4+ digits)
                  </label>
                  <input
                    id="pin"
                    type="password"
                    value={pin}
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 8))}
                    placeholder="Enter PIN..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    maxLength={8}
                  />
                </div>
                <div>
                  <label htmlFor="confirmPin" className="block text-sm font-medium text-gray-700 mb-1">
                    Confirm PIN
                  </label>
                  <input
                    id="confirmPin"
                    type="password"
                    value={confirmPin}
                    onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 8))}
                    placeholder="Confirm PIN..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    maxLength={8}
                  />
                </div>
                {pin && confirmPin && pin !== confirmPin && (
                  <p className="text-xs text-red-600">PINs do not match</p>
                )}
              </div>
            )}
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={
                !title.trim() ||
                isCreating ||
                (showPinSection && (pin.length < 4 || pin !== confirmPin))
              }
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isCreating ? "Creating..." : "Create"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
