import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { CreateDocumentModal } from "./CreateDocumentModal";
import { SearchBar } from "./SearchBar";
import { toast } from "../lib/toast";

interface SidebarProps {
  selectedDocumentId: Id<"documents"> | null;
  onSelectDocument: (id: Id<"documents"> | null) => void;
  isOpen: boolean;
  onToggle: () => void;
}

export function Sidebar({ selectedDocumentId, onSelectDocument, isOpen, onToggle }: SidebarProps) {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  
  const documents = useQuery(api.documents.list);
  const searchResults = useQuery(api.documents.search, { query: searchQuery });
  const user = useQuery(api.auth.loggedInUser);
  const canCreatePublic = useQuery(api.documents.canCreatePublic);
  const deleteDocument = useMutation(api.documents.delete_);

  const displayedDocuments = searchQuery.trim() ? searchResults : documents;

  const handleDeleteDocument = async (id: Id<"documents">, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Are you sure you want to delete this document?")) {
      const wasSelected = selectedDocumentId === id;
      if (wasSelected) onSelectDocument(null);
      try {
        await deleteDocument({ id });
      } catch (error) {
        if (wasSelected) onSelectDocument(id);
        toast.error(error instanceof Error ? error.message : "Could not delete document");
      }
    }
  };

  if (!isOpen) {
    return null;
  }

  return (
    <>
      <aside className="workspace-sidebar w-80 border-r border-gray-200 flex flex-col">
        <div className="sidebar-heading p-5 border-b border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-gray-400">Library / 01</p>
              <h2 className="mt-1 text-lg font-semibold text-gray-900">Documents</h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowCreateModal(true)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                title="Create new document"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </button>
              <button
                onClick={onToggle}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                title="Close sidebar"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
          <SearchBar value={searchQuery} onChange={setSearchQuery} />
        </div>

        <div className="flex-1 overflow-y-auto">
          {displayedDocuments?.length === 0 ? (
            <div className="p-4 text-center text-gray-500">
              {searchQuery.trim() ? "No documents found" : "No documents yet"}
            </div>
          ) : (
            <div className="document-list p-3">
              {displayedDocuments?.map((doc) => (
                <div
                  key={doc._id}
                  onClick={() => onSelectDocument(doc._id)}
                  className={`document-row group p-3 rounded-lg cursor-pointer transition-colors mb-1 ${
                    selectedDocumentId === doc._id
                      ? "bg-blue-50 border border-blue-200"
                      : "hover:bg-gray-50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-medium text-gray-900 truncate">
                          {doc.title}
                        </h3>
                        {doc.isLocked && (
                          <svg className="w-4 h-4 text-amber-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                          </svg>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          doc.isPublic 
                            ? "bg-green-100 text-green-700" 
                            : "bg-gray-100 text-gray-600"
                        }`}>
                          {doc.isPublic ? "Public" : "Private"}
                        </span>
                        <span className="text-xs text-gray-500">
                          {new Date(doc.lastModified).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    {(doc.isPublic ? canCreatePublic : doc.createdBy === user?._id) && (
                      <button
                        onClick={(e) => void handleDeleteDocument(doc._id, e)}
                        className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-100 rounded transition-all"
                        title="Delete document"
                      >
                        <svg className="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>

      {showCreateModal && (
        <CreateDocumentModal
          onClose={() => setShowCreateModal(false)}
          onDocumentCreated={onSelectDocument}
        />
      )}
    </>
  );
}
