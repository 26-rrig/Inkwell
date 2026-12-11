import { useRef } from "react";
import { useBlockNoteSync } from "@convex-dev/prosemirror-sync/blocknote";
import { BlockNoteView } from "@blocknote/mantine";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { toast } from "../lib/toast";
import "@blocknote/core/fonts/inter.css";
import "@blocknote/mantine/style.css";

interface CollaborativeEditorProps {
  documentId: Id<"documents">;
  canEdit: boolean;
}

const EMPTY_DOC = { type: "doc", content: [] };

export function CollaborativeEditor({ documentId, canEdit }: CollaborativeEditorProps) {
  const sync = useBlockNoteSync(api.prosemirror, documentId);
  const fileInput = useRef<HTMLInputElement>(null);

  const download = (filename: string, mimeType: string, content: string) => {
    const url = URL.createObjectURL(new Blob([content], { type: mimeType }));
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const exportDocument = async (format: "markdown" | "text" | "html") => {
    if (!sync.editor) return;
    try {
      if (format === "html") {
        const html = await sync.editor.blocksToHTMLLossy();
        download("document.html", "text/html;charset=utf-8", `<!doctype html><meta charset="utf-8">${html}`);
        return;
      }

      const markdown = await sync.editor.blocksToMarkdownLossy();
      const plainText = markdown
        .replace(/`([^`]+)`/g, "$1")
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
        .replace(/^[#>*+-]\s?/gm, "")
        .replace(/[*_~]/g, "");
      const isText = format === "text";
      download(
        isText ? "document.txt" : "document.md",
        isText ? "text/plain;charset=utf-8" : "text/markdown;charset=utf-8",
        isText ? plainText : markdown,
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not export document");
    }
  };

  const importMarkdown = async (file?: File) => {
    if (!file || !sync.editor || !canEdit) return;
    try {
      const markdown = await file.text();
      const blocks = await sync.editor.tryParseMarkdownToBlocks(markdown);
      sync.editor.replaceBlocks(sync.editor.document, blocks);
      toast.success("Document imported");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not import document");
    } finally {
      if (fileInput.current) fileInput.current.value = "";
    }
  };

  if (sync.isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-500">Loading document...</p>
        </div>
      </div>
    );
  }

  if (!sync.editor) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h2 className="text-xl font-medium text-gray-900 mb-2">
            Document is empty
          </h2>
          <p className="text-gray-500 mb-4">
            This document hasn't been created yet. Click below to initialize it.
          </p>
          {canEdit && (
            <button
              onClick={() => void sync.create(EMPTY_DOC)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Create Document
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="h-full">
      <div className="flex items-center justify-end gap-2 border-b border-gray-100 px-8 py-3">
        {canEdit && (
          <>
            <input
              ref={fileInput}
              type="file"
              accept=".md,.markdown,.txt,text/markdown,text/plain"
              className="hidden"
              onChange={(event) => void importMarkdown(event.target.files?.[0])}
            />
            <button
              onClick={() => fileInput.current?.click()}
              className="rounded-lg border border-gray-200 px-3 py-2 text-xs hover:bg-gray-50"
            >
              Import Markdown / text
            </button>
          </>
        )}
        <button onClick={() => void exportDocument("markdown")} className="rounded-lg border border-gray-200 px-3 py-2 text-xs hover:bg-gray-50">
          Export .md
        </button>
        <button onClick={() => void exportDocument("text")} className="rounded-lg border border-gray-200 px-3 py-2 text-xs hover:bg-gray-50">
          Export .txt
        </button>
        <button onClick={() => void exportDocument("html")} className="rounded-lg border border-gray-200 px-3 py-2 text-xs hover:bg-gray-50">
          Export .html
        </button>
      </div>
      <div className="max-w-4xl mx-auto p-8 h-full">
        <BlockNoteView
          editor={sync.editor}
          theme="light"
          editable={canEdit}
          className="min-h-full"
        />
      </div>
    </div>
  );
}
