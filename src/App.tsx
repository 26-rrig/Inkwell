import { Authenticated, Unauthenticated, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { SignInForm } from "./SignInForm";
import { VisualNotifications } from "./lib/notifications";
import { DocumentEditor } from "./components/DocumentEditor";
import { Sidebar } from "./components/Sidebar";
import { SettingsModal } from "./components/SettingsModal";
import { useEffect, useState } from "react";
import { Id } from "../convex/_generated/dataModel";

export default function App() {
  return (
    <div className="app-shell min-h-screen flex bg-gray-50">
      <Authenticated>
        <MainApp />
      </Authenticated>
      <Unauthenticated>
        <div className="login-page grid min-h-screen flex-1 lg:grid-cols-[1.1fr_0.9fr]">
          <section className="login-story relative flex flex-col justify-between overflow-hidden bg-[#101114] px-8 py-10 text-white sm:px-14 lg:px-20 lg:py-16">
            <div className="absolute -right-36 -top-32 h-[28rem] w-[28rem] rounded-full border border-white/10" />
            <div className="absolute -right-16 -top-12 h-[20rem] w-[20rem] rounded-full border border-white/10" />
            <div className="login-orbit absolute -bottom-48 -left-40 h-[32rem] w-[32rem] rounded-full border border-white/10" />
            <div className="relative">
              <p className="font-mono text-xs uppercase tracking-[0.32em] text-white/50">Inkwell / Writing studio</p>
              <h1 className="login-headline mt-24 max-w-3xl text-5xl font-medium leading-[1.08] tracking-[-0.06em] sm:text-7xl">
                Make room
                <br/>
                <span className="font-caveat text-[1.25em] font-bold tracking-normal text-[#5265E0]">for your ideas.</span>
              </h1>
              <p className="mt-8 max-w-xl text-lg leading-8 text-white/65">
                A focused space for notes, long-form writing, and shared work. Keep your thinking
                clear, your documents organized, and your collaborators close.
              </p>
              <div className="mt-12 grid max-w-xl grid-cols-2 gap-3 font-mono text-xs uppercase tracking-wider text-white/55">
                <div className="border-t border-white/15 pt-3">01 / Write without friction</div>
                <div className="border-t border-white/15 pt-3">02 / Share with intention</div>
                <div className="border-t border-white/15 pt-3">03 / Stay in control</div>
                <div className="border-t border-white/15 pt-3">04 / Think in blocks</div>
              </div>
            </div>
            <p className="relative mt-20 font-mono text-xs text-white/40">YOUR DATA IS YOURS. | Inkwell is a private writing space. We do not sell your data or show you ads.</p>
          </section>
          <section className="login-form-panel flex items-center justify-center px-6 py-14 sm:px-12">
            <div className="login-form-card w-full max-w-md">
              <div className="mb-9">
                <p className="font-mono text-xs uppercase tracking-[0.25em] text-gray-500">Your workspace awaits</p>
                <h2 className="login-form-title mt-3 text-3xl font-semibold tracking-tight text-gray-950">Welcome to Inkwell</h2>
                <p className="mt-2 text-sm leading-6 text-gray-500">Sign in to pick up where your ideas left off.</p>
              </div>
              <SignInForm />
              <p className="mt-6 text-center text-sm text-gray-500">
                Need help?{" "}
                <a
                  href="mailto:rayanr.business1607@gmail.com"
                  className="font-medium text-[#5265E0] hover:underline"
                >
                  Contact support: rayanr.business1607@gmail.com
                </a>
              </p>
              <p className="mt-8 text-center font-mono text-[10px] uppercase tracking-[0.18em] text-gray-400">
                RAYAN RAHMAN. | INKWELL 2027.
              </p>
            </div>
          </section>
        </div>
      </Unauthenticated>
      <VisualNotifications />
    </div>
  );
}

function MainApp() {
  const [selectedDocumentId, setSelectedDocumentId] = useState<Id<"documents"> | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [tutorialStep, setTutorialStep] = useState<number | null>(null);
  const user = useQuery(api.auth.loggedInUser);

  useEffect(() => {
    if (!user?._id) return;
    const key = `inkwell:onboarding:${user._id}`;
    if (!localStorage.getItem(key)) setTutorialStep(0);
  }, [user?._id]);

  const finishTutorial = () => {
    if (user?._id) localStorage.setItem(`inkwell:onboarding:${user._id}`, "complete");
    setTutorialStep(null);
  };

  return (
    <>
      <Sidebar
        selectedDocumentId={selectedDocumentId}
        onSelectDocument={setSelectedDocumentId}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
      />
      <div className="flex-1 flex flex-col">
        <header className="workspace-header bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {!sidebarOpen && (
              <button
                onClick={() => setSidebarOpen(true)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            )}
            <div>
              <h1 className="font-caveat text-3xl font-bold leading-none text-black">
                Inkwell
              </h1>
              <p className="font-mono text-[10px] uppercase tracking-[0.17em] text-gray-500">
                Writing studio <span className="text-gray-300">/</span> by Rayan Rahman
              </p>
            </div>
          </div>
          <button
            onClick={() => setSettingsOpen(true)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            title="Settings"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </button>
        </header>
        <main className="flex-1">
          {selectedDocumentId ? (
            <DocumentEditor key={selectedDocumentId} documentId={selectedDocumentId} />
          ) : (
            <div className="workspace-empty-state flex min-h-[calc(100vh-5rem)] items-center justify-center p-6 sm:p-10">
              <div className="empty-state-content relative w-full max-w-4xl overflow-hidden rounded-[2rem] border border-gray-200 bg-white p-8 text-left sm:p-12 lg:p-16">
                <div className="mb-7 flex h-16 w-16 items-center justify-center rounded-xl bg-gray-100">
                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h2 className="empty-state-title text-4xl font-medium leading-tight tracking-tight text-gray-900 sm:text-6xl">
                  A clear page is a
                  <br />
                  <span className="font-caveat text-[1.1em] font-bold tracking-normal text-[#586be8]">good place to begin.</span>
                </h2>
                <p className="mt-4 max-w-xl text-base leading-7 text-gray-500">
                  Your next thought, first draft, or shared idea belongs here. Choose a document
                  from your library or create a new one to get started.
                </p>
                <div className="mt-10 grid gap-3 border-t border-gray-200 pt-6 font-mono text-[10px] uppercase tracking-[0.16em] text-gray-400 sm:grid-cols-3">
                  <span><b className="mr-2 text-[#586be8]">01</b> Pick a document</span>
                  <span><b className="mr-2 text-[#586be8]">02</b> Find your rhythm</span>
                  <span><b className="mr-2 text-[#586be8]">03</b> Share when ready</span>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
      
      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />

      {tutorialStep !== null && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/55 p-4">
          <section className="tutorial-panel w-full max-w-lg rounded-2xl bg-white p-7 shadow-2xl" role="dialog" aria-modal="true" aria-labelledby="tutorial-title">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-gray-500">
              Getting started · {tutorialStep + 1} / 3
            </p>
            <h2 id="tutorial-title" className="mt-3 text-2xl font-semibold text-gray-900">
              {["Your writing desk", "Bring people in", "Make it yours"][tutorialStep]}
            </h2>
            <p className="mt-3 leading-7 text-gray-600">
              {[
                "Create a document from the sidebar, then write with headings, lists, and rich text blocks. Your changes sync as you work.",
                "Share a document with an existing Inkwell account by entering its email. Choose whether that person can edit.",
                "Open Settings to switch themes, adjust type size and font, and tune contrast and motion to suit your workflow.",
              ][tutorialStep]}
            </p>
            <div className="mt-7 flex justify-between">
              <button onClick={finishTutorial} className="text-sm text-gray-500 hover:text-gray-900">Skip tutorial</button>
              <button
                onClick={() => tutorialStep === 2 ? finishTutorial() : setTutorialStep(tutorialStep + 1)}
                className="rounded-lg bg-gray-900 px-4 py-2 text-sm text-white hover:bg-gray-700"
              >
                {tutorialStep === 2 ? "Get started" : "Next"}
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
