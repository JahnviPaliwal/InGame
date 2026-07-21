import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { Trash2, X } from "lucide-react";
import Avatar from "../common/Avatar";
import { statusApi } from "../../api/status";
import { useOwnProfile } from "../../context/OwnProfileContext";

const SLIDE_MS = 5000;

function timeAgo(dateString) {
  const minutes = Math.floor((Date.now() - new Date(dateString).getTime()) / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  return `${Math.floor(minutes / 60)}h ago`;
}

export default function StoryViewer({ user, statuses, onClose, onDeleted }) {
  const { profile: me } = useOwnProfile();
  const [index, setIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  const current = statuses[index];
  const isMine = current?.user?._id === me?._id;

  useEffect(() => {
    setProgress(0);
    const start = Date.now();
    const tick = setInterval(() => {
      const pct = Math.min(100, ((Date.now() - start) / SLIDE_MS) * 100);
      setProgress(pct);
      if (pct >= 100) {
        clearInterval(tick);
        goNext();
      }
    }, 50);
    return () => clearInterval(tick);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  function goNext() {
    if (index < statuses.length - 1) setIndex((i) => i + 1);
    else onClose();
  }

  function goPrev() {
    if (index > 0) setIndex((i) => i - 1);
  }

  async function handleDelete() {
    await statusApi.remove(current._id);
    onDeleted?.(current._id);
    if (statuses.length === 1) onClose();
    else goNext();
  }

  if (!current) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90">
      <div className="relative flex h-full max-h-[720px] w-full max-w-sm flex-col overflow-hidden rounded-lg sm:h-[90vh]">
        {/* Progress bars */}
        <div className="absolute left-0 right-0 top-0 z-10 flex gap-1 p-2">
          {statuses.map((s, i) => (
            <div key={s._id} className="h-1 flex-1 overflow-hidden rounded-full bg-white/30">
              <div
                className="h-full bg-white"
                style={{ width: `${i < index ? 100 : i === index ? progress : 0}%` }}
              />
            </div>
          ))}
        </div>

        {/* Header */}
        <div className="absolute left-0 right-0 top-4 z-10 flex items-center justify-between px-3 pt-2">
          <Link to={`/profile/${user._id}`} onClick={onClose} className="flex items-center gap-2">
            <Avatar src={user.photoUrl} name={user.name} size="sm" />
            <span className="text-sm font-medium text-white">{user.name}</span>
            <span className="text-xs text-white/60">{timeAgo(current.createdAt)}</span>
          </Link>
          <div className="flex items-center gap-1">
            {isMine && (
              <button onClick={handleDelete} className="rounded-full p-1.5 text-white/80 hover:bg-white/10">
                <Trash2 size={16} />
              </button>
            )}
            <button onClick={onClose} className="rounded-full p-1.5 text-white/80 hover:bg-white/10">
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Slide content */}
        <div className="relative flex flex-1 items-center justify-center bg-black">
          {current.type === "image" ? (
            <img src={current.content} alt="" className="max-h-full max-w-full object-contain" />
          ) : (
            <div
              className="flex h-full w-full items-center justify-center p-8 text-center text-xl font-semibold text-white"
              style={{ background: current.backgroundColor || "#A9713E" }}
            >
              {current.content}
            </div>
          )}

          {/* Tap zones */}
          <button onClick={goPrev} className="absolute left-0 top-0 h-full w-1/3" aria-label="Previous" />
          <button onClick={goNext} className="absolute right-0 top-0 h-full w-1/3" aria-label="Next" />
        </div>
      </div>
    </div>,
    document.body
  );
}
