import { useEffect, useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { CollaborativeEditor } from "./CollaborativeEditor";
import { DocumentHeader } from "./DocumentHeader";
import { PresenceIndicator } from "./PresenceIndicator";
import { PinModal } from "./PinModal";

interface DocumentEditorProps {
  documentId: Id<"documents">;
}

export function DocumentEditor({ documentId }: DocumentEditorProps) {
  const document = useQuery(api.documents.get, { id: documentId });
  const userId = useQuery(api.presence.getUserId);
  const [unlockStartedAt, setUnlockStartedAt] = useState<number | null>(null);
  const [showPinModal, setShowPinModal] = useState(false);
  const isUnlocked = unlockStartedAt !== null;

  useEffect(() => {
    if (unlockStartedAt === null) return;
    const expiresIn = Math.max(0, unlockStartedAt + 15 * 60 * 1000 - Date.now());
    const timeout = window.setTimeout(() => setUnlockStartedAt(null), expiresIn);
    return () => window.clearTimeout(timeout);
  }, [unlockStartedAt]);

  if (document === undefined) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (document === null) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-medium text-gray-900 mb-2">
            Document not found
          </h2>
          <p className="text-gray-500">
            This document may have been deleted or you don't have permission to view it.
          </p>
        </div>
      </div>
    );
  }

  // Check if document is locked and user hasn't unlocked it yet
  if (document.isLocked && !isUnlocked) {
    return (
      <>
        <div className="h-full flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-blue-100 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h2 className="text-xl font-medium text-gray-900 mb-2">
              Document is Locked
            </h2>
            <p className="text-gray-500 mb-4">
              This document is protected with a PIN
            </p>
            <button
              onClick={() => setShowPinModal(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Enter PIN to Unlock
            </button>
          </div>
        </div>
        {showPinModal && (
          <PinModal
            documentId={documentId}
            documentTitle={document.title}
            onSuccess={() => {
              setUnlockStartedAt(Date.now());
              setShowPinModal(false);
            }}
            onClose={() => setShowPinModal(false)}
          />
        )}
      </>
    );
  }

  return (
    <>
      <div className="h-full flex flex-col">
        <div className="document-toolbar border-b border-gray-200 bg-white">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              <DocumentHeader document={document} />
              {userId && (
                <PresenceIndicator 
                  roomId={documentId} 
                  userId={userId} 
                />
              )}
            </div>
          </div>
        </div>
        
        <div className="document-canvas flex-1 bg-white">
          <CollaborativeEditor key={documentId} documentId={documentId} canEdit={document.canEdit} />
        </div>
      </div>

    </>
  );
}
