import { useEffect, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "../lib/toast";
import { useAuthActions } from "@convex-dev/auth/react";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type Theme = "light" | "dark" | "system";
type FontFamily = "mono" | "sans" | "serif";
type TextSize = "small" | "medium" | "large" | "extra-large";
type SettingUpdate =
  | { theme: Theme }
  | { fontFamily: FontFamily }
  | { textSize: TextSize }
  | { boldText: boolean }
  | { highContrast: boolean }
  | { reducedMotion: boolean };

export function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const settings = useQuery(api.settings.get);
  const updateSettings = useMutation(api.settings.update);
  const { signOut } = useAuthActions();
  const [textSize, setTextSize] = useState<TextSize>("medium");
  const [fontFamily, setFontFamily] = useState<FontFamily>("mono");
  const [theme, setTheme] = useState<Theme>("light");
  const [boldText, setBoldText] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (!settings) return;
    setTextSize((settings.textSize as TextSize) || "medium");
    setFontFamily((settings.fontFamily as FontFamily) || "mono");
    setTheme((settings.theme as Theme) || "light");
    setBoldText(settings.boldText || false);
    setHighContrast(settings.highContrast || false);
    setReducedMotion(settings.reducedMotion || false);
  }, [settings]);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-text-size", textSize);
    root.setAttribute("data-theme", theme);
    root.setAttribute("data-font-family", fontFamily);
    if (boldText) root.setAttribute("data-bold-text", "true");
    else root.removeAttribute("data-bold-text");
    if (highContrast) root.setAttribute("data-high-contrast", "true");
    else root.removeAttribute("data-high-contrast");
    if (reducedMotion) root.setAttribute("data-reduced-motion", "true");
    else root.removeAttribute("data-reduced-motion");
  }, [textSize, fontFamily, theme, boldText, highContrast, reducedMotion]);

  const save = async (update: SettingUpdate) => {
    try {
      await updateSettings(update);
      toast.success("Settings saved");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to save setting");
    }
  };

  const handleSignOut = async () => {
    if (!confirm("Are you sure you want to sign out?")) return;
    try {
      await signOut();
      toast.success("Successfully signed out");
      onClose();
    } catch {
      toast.error("Failed to sign out");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="settings-panel max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-gray-500">Workspace</p>
            <h2 className="text-2xl font-semibold text-gray-900">Settings</h2>
          </div>
          <button onClick={onClose} className="rounded-lg p-2 hover:bg-gray-100" aria-label="Close settings">
            <span aria-hidden="true">×</span>
          </button>
        </div>

        <div className="space-y-8">
          <section>
            <h3 className="mb-4 text-lg font-medium text-gray-900">Appearance</h3>
            <label className="mb-4 block text-sm font-medium text-gray-700" htmlFor="theme">
              Color theme
            </label>
            <select
              id="theme"
              value={theme}
              onChange={(event) => {
                const value = event.target.value as Theme;
                setTheme(value);
                void save({ theme: value });
              }}
              className="mb-5 w-full rounded-lg border border-gray-300 bg-white px-3 py-2"
            >
              <option value="light">Light</option>
              <option value="dark">Dark</option>
              <option value="system">Match system</option>
            </select>

            <label className="mb-2 block text-sm font-medium text-gray-700" htmlFor="font-family">
              Reading font
            </label>
            <select
              id="font-family"
              value={fontFamily}
              onChange={(event) => {
                const value = event.target.value as FontFamily;
                setFontFamily(value);
                void save({ fontFamily: value });
              }}
              className="mb-5 w-full rounded-lg border border-gray-300 bg-white px-3 py-2"
            >
              <option value="mono">IBM Plex Mono</option>
              <option value="sans">Inter / system sans</option>
              <option value="serif">Merriweather</option>
            </select>

            <label className="mb-2 block text-sm font-medium text-gray-700" htmlFor="text-size">
              Text size
            </label>
            <select
              id="text-size"
              value={textSize}
              onChange={(event) => {
                const value = event.target.value as TextSize;
                setTextSize(value);
                void save({ textSize: value });
              }}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2"
            >
              <option value="small">Small</option>
              <option value="medium">Medium</option>
              <option value="large">Large</option>
              <option value="extra-large">Extra large</option>
            </select>
          </section>

          <section className="border-t border-gray-200 pt-6">
            <h3 className="mb-4 text-lg font-medium text-gray-900">Accessibility</h3>
            <div className="space-y-4">
              {[
                {
                  label: "Bold text",
                  description: "Increase font weight throughout the app.",
                  value: boldText,
                  update: (value: boolean) => {
                    setBoldText(value);
                    void save({ boldText: value });
                  },
                },
                {
                  label: "High contrast",
                  description: "Strengthen text and border contrast.",
                  value: highContrast,
                  update: (value: boolean) => {
                    setHighContrast(value);
                    void save({ highContrast: value });
                  },
                },
                {
                  label: "Reduced motion",
                  description: "Minimize animations and transitions.",
                  value: reducedMotion,
                  update: (value: boolean) => {
                    setReducedMotion(value);
                    void save({ reducedMotion: value });
                  },
                },
              ].map((setting) => (
                <label key={setting.label} className="flex items-center justify-between gap-4">
                  <span>
                    <span className="block text-sm font-medium text-gray-800">{setting.label}</span>
                    <span className="block text-xs text-gray-500">{setting.description}</span>
                  </span>
                  <input
                    type="checkbox"
                    checked={setting.value}
                    onChange={(event) => setting.update(event.target.checked)}
                    className="h-5 w-5 accent-blue-600"
                  />
                </label>
              ))}
            </div>
          </section>

          <section className="border-t border-gray-200 pt-6">
            <h3 className="mb-2 text-lg font-medium text-gray-900">Privacy & security</h3>
            <p className="text-sm leading-6 text-gray-600">
              Shared documents are limited to invited accounts. Public documents can only be created
              and managed by the workspace owner; invited editors are explicitly selected per document.
            </p>
          </section>
        </div>

        <div className="mt-8 flex items-center justify-between border-t border-gray-200 pt-6">
          <span className="text-xs text-gray-500">Inkwell · Created by Rayan Rahman</span>
          <div className="flex gap-3">
            <button onClick={() => void handleSignOut()} className="rounded-lg border border-red-200 px-4 py-2 text-sm text-red-700 hover:bg-red-50">
              Sign out
            </button>
            <button onClick={onClose} className="rounded-lg bg-gray-900 px-4 py-2 text-sm text-white hover:bg-gray-700">
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
