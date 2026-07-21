import { useState } from "react";
import { Paintbrush } from "lucide-react";

const PRESETS = [
  { name: "Default", value: null },
  { name: "Warm", value: "linear-gradient(135deg, rgb(var(--brand-50)), rgb(var(--color-canvas)))" },
  { name: "Slate", value: "rgb(var(--color-canvas))" },
  { name: "Sunset", value: "linear-gradient(135deg, #f6d9c4, #e8b4a0)" },
  { name: "Forest", value: "linear-gradient(135deg, #d7e4d3, #b9cdb3)" },
  { name: "Night", value: "linear-gradient(135deg, #2b2622, #1b1a19)" },
];

export function getStoredBackground(conversationId) {
  try {
    return localStorage.getItem(`chat-bg-${conversationId}`) || null;
  } catch {
    return null;
  }
}

export default function ChatBackgroundPicker({ conversationId, onChange }) {
  const [open, setOpen] = useState(false);
  const [customUrl, setCustomUrl] = useState("");

  function apply(value) {
    try {
      if (value) localStorage.setItem(`chat-bg-${conversationId}`, value);
      else localStorage.removeItem(`chat-bg-${conversationId}`);
    } catch {
      // localStorage may be unavailable (private browsing, etc.) — background just won't persist.
    }
    onChange(value);
    setOpen(false);
  }

  return (
    <div className="relative">
      <button onClick={() => setOpen((v) => !v)} className="rounded-full p-2 text-ink/50 hover:bg-ink/5" title="Chat background">
        <Paintbrush size={16} />
      </button>

      {open && (
        <div className="absolute right-0 top-full z-10 mt-1 w-56 rounded-lg border border-ink/10 bg-paper p-3 shadow-lg">
          <p className="mb-2 text-xs font-medium text-ink/50">Chat background</p>
          <div className="grid grid-cols-3 gap-2">
            {PRESETS.map((preset) => (
              <button
                key={preset.name}
                onClick={() => apply(preset.value)}
                title={preset.name}
                className="h-10 rounded-md border border-ink/10"
                style={{ background: preset.value || "rgb(var(--color-canvas))" }}
              />
            ))}
          </div>
          <div className="mt-3 flex gap-1.5">
            <input
              value={customUrl}
              onChange={(e) => setCustomUrl(e.target.value)}
              placeholder="Image URL"
              className="flex-1 rounded-md border border-ink/15 px-2 py-1 text-xs outline-none focus:border-brand-500"
            />
            <button
              onClick={() => customUrl.trim() && apply(`url(${customUrl.trim()})`)}
              className="rounded-md bg-brand-500 px-2 text-xs font-medium text-white"
            >
              Set
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
