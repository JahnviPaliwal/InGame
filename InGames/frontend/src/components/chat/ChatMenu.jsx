import { useEffect, useRef, useState } from "react";
import { Eraser, LogOut, MoreVertical, Pin, PinOff, ShieldOff, Trash2, UserX } from "lucide-react";

// Three-dot menu for one chat. The list is position: fixed so the scrolling
// chat list never cuts it off.
export default function ChatMenu({ chat, onPin, onBlock, onClear, onLeave, onDelete, onError }) {
  const [pos, setPos] = useState(null);
  const [confirming, setConfirming] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!pos) return;
    const close = () => setPos(null);
    const onDown = (e) => !ref.current?.contains(e.target) && close();
    const onKey = (e) => e.key === "Escape" && close();
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close, true);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", close, true);
    };
  }, [pos]);

  function toggle(e) {
    if (pos) return setPos(null);
    const r = e.currentTarget.getBoundingClientRect();
    const up = r.bottom + 180 > window.innerHeight;
    setConfirming(false);
    setPos({ right: window.innerWidth - r.right, ...(up ? { bottom: window.innerHeight - r.top } : { top: r.bottom }) });
  }

  const run = (action) => async () => {
    setPos(null);
    try {
      await action();
    } catch (err) {
      onError(err.message);
    }
  };

  const item = (Icon, label, onClick, danger) => (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      className={`flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm hover:bg-ink/5 ${danger ? "text-red-400" : "text-ink/80"}`}
    >
      <Icon size={15} /> {label}
    </button>
  );

  return (
    <div ref={ref} className="shrink-0">
      <button type="button" onClick={toggle} aria-label="Chat options" aria-haspopup="menu" aria-expanded={!!pos} className="p-1.5 text-ink/50 hover:bg-ink/10 hover:text-ink">
        <MoreVertical size={16} />
      </button>
      {pos && (
        <div role="menu" style={pos} className="fixed z-50 w-44 border border-fold-line bg-paper py-1 shadow-xl">
          {item(chat.isPinned ? PinOff : Pin, chat.isPinned ? "Unpin chat" : "Pin chat", run(onPin))}
          {chat.isGroup
            ? item(LogOut, "Leave group", run(onLeave))
            : item(chat.isBlocked ? ShieldOff : UserX, chat.isBlocked ? "Unblock user" : "Block user", run(onBlock))}
          {item(Eraser, "Clear chat", run(onClear))}
          {item(Trash2, confirming ? "Confirm delete" : "Delete chat", confirming ? run(onDelete) : () => setConfirming(true), true)}
        </div>
      )}
    </div>
  );
}
