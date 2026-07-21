import { useState } from "react";

const CATEGORIES = {
  Smileys: ["😀", "😂", "🤣", "😊", "😍", "😘", "😜", "🤔", "😎", "🥳", "😭", "😡", "🥺", "😴", "🤯", "🙃"],
  Gestures: ["👍", "👎", "👏", "🙌", "🤝", "🙏", "💪", "✌️", "🤞", "👌", "🤙", "👋"],
  Gaming: ["🎮", "🕹️", "🏆", "🥇", "🔥", "⚡", "💥", "🎯", "🎲", "👑", "💀", "🧠"],
  Hearts: ["❤️", "🧡", "💛", "💚", "💙", "💜", "🖤", "🤍", "💯", "✨"],
};

export default function EmojiPicker({ onSelect }) {
  const [category, setCategory] = useState("Smileys");

  return (
    <div className="w-64 rounded-lg border border-ink/10 bg-paper p-2 shadow-lg">
      <div className="flex gap-1 border-b border-ink/10 pb-2">
        {Object.keys(CATEGORIES).map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`rounded-md px-2 py-1 text-xs font-medium ${
              category === cat ? "bg-brand-50 text-brand-600" : "text-ink/50 hover:bg-ink/5"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>
      <div className="mt-2 grid grid-cols-8 gap-1">
        {CATEGORIES[category].map((emoji) => (
          <button
            key={emoji}
            onClick={() => onSelect(emoji)}
            className="flex h-7 w-7 items-center justify-center rounded hover:bg-ink/5 text-lg"
          >
            {emoji}
          </button>
        ))}
      </div>
    </div>
  );
}
