import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export const isVideo = (url) => /-video\.(mp4|webm)$/.test(url);

// Always shows the whole picture or frame (object-contain), never a crop.
export function MediaItem({ url, className }) {
  return isVideo(url) ? (
    <video src={url} controls playsInline preload="metadata" className={className} />
  ) : (
    <img src={url} alt="" loading="lazy" className={className} />
  );
}

// One item keeps its own shape; several swipe inside one frame, like Instagram.
export default function PostMedia({ urls }) {
  const track = useRef(null);
  const [index, setIndex] = useState(0);

  if (urls.length === 1) {
    return (
      <div className="mt-3 flex justify-center bg-black">
        <MediaItem url={urls[0]} className="max-h-[32rem] w-full object-contain" />
      </div>
    );
  }

  const go = (i) => track.current.scrollTo({ left: i * track.current.clientWidth, behavior: "smooth" });

  function onScroll(e) {
    const next = Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth);
    if (next === index) return;
    e.currentTarget.querySelectorAll("video").forEach((v) => v.pause());
    setIndex(next);
  }

  const arrow = "absolute top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-1.5 text-white hover:bg-black/80";

  return (
    <div className="mt-3">
      <div className="relative">
        <div ref={track} onScroll={onScroll} className="flex snap-x snap-mandatory overflow-x-auto bg-black [scrollbar-width:none]">
          {urls.map((url, i) => (
            <div key={url + i} className="flex aspect-square max-h-[32rem] w-full shrink-0 snap-center items-center justify-center">
              <MediaItem url={url} className="h-full w-full object-contain" />
            </div>
          ))}
        </div>
        {index > 0 && (
          <button type="button" aria-label="Previous" onClick={() => go(index - 1)} className={`${arrow} left-2`}>
            <ChevronLeft size={18} />
          </button>
        )}
        {index < urls.length - 1 && (
          <button type="button" aria-label="Next" onClick={() => go(index + 1)} className={`${arrow} right-2`}>
            <ChevronRight size={18} />
          </button>
        )}
        <span className="absolute right-2 top-2 rounded-full bg-black/60 px-2 py-0.5 text-xs text-white">
          {index + 1}/{urls.length}
        </span>
      </div>
      <div className="mt-2 flex justify-center gap-1.5">
        {urls.map((url, i) => (
          <span key={url + i} className={`h-1.5 w-1.5 rounded-full ${i === index ? "bg-brand-500" : "bg-ink/20"}`} />
        ))}
      </div>
    </div>
  );
}
