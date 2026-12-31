import { X } from "lucide-react";

// Every image/GIF in a comment is shown inside the same fixed-size box.
// `object-contain` scales it down to fit WITHOUT cropping (smaller images
// are never enlarged), and clicking opens the original at full size.
const BOX = "flex h-44 w-44 max-w-full items-center justify-center overflow-hidden bg-ink/[0.06]";

export function CommentImages({ urls }) {
  if (!urls?.length) return null;
  return (
    <div className="mt-1.5 flex flex-wrap gap-1.5">
      {urls.map((url, i) => (
        <a key={url + i} href={url} target="_blank" rel="noreferrer" className={BOX} title="Open full size">
          <img src={url} alt="Attached" loading="lazy" className="max-h-full max-w-full object-contain" />
        </a>
      ))}
    </div>
  );
}

// Small version of the same box for the composer's "about to send" row.
export function ImageThumb({ url, onRemove }) {
  return (
    <div className="relative flex h-16 w-16 items-center justify-center overflow-hidden bg-ink/[0.06]">
      <img src={url} alt="Attached" className="max-h-full max-w-full object-contain" />
      <button
        type="button"
        onClick={onRemove}
        title="Remove"
        className="absolute right-0.5 top-0.5 rounded-full bg-black/60 p-0.5 text-white hover:bg-black/80"
      >
        <X size={10} />
      </button>
    </div>
  );
}
