import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Smile } from "lucide-react";
import { CATEGORIES } from "../chat/emojis";
import StickerImage from "../stickers/StickerImage";
import { STICKERS } from "../../avatar/options";
import { useOwnProfile } from "../../context/OwnProfileContext";
import { gifsApi } from "../../api/gifs";

const TABS = ["Emoji", "Stickers", "GIFs"];

// One button, WhatsApp-style panel with Emoji / Stickers / GIFs tabs.
export default function MediaPicker({ onEmoji, onSticker, onGif, disabled }) {
  const { profile } = useOwnProfile();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState("Emoji");
  const [category, setCategory] = useState(CATEGORIES[0].id);
  const [query, setQuery] = useState("");
  const [gifs, setGifs] = useState([]);
  const [status, setStatus] = useState("");
  const ref = useRef(null);
  const sheet = profile?.stickerSheet;

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => !ref.current?.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  // Trending GIFs until something is typed.
  useEffect(() => {
    if (!open || tab !== "GIFs") return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      setStatus("Loading…");
      try {
        const q = query.trim();
        const res = q ? await gifsApi.search(q, 0) : await gifsApi.trending(0);
        if (cancelled) return;
        setGifs(res.data);
        setStatus(res.data.length ? "" : "No GIFs found");
      } catch (err) {
        if (cancelled) return;
        setGifs([]);
        setStatus(err.message);
      }
    }, 350);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [open, tab, query]);

  const pickAndClose = (fn, value) => () => {
    setOpen(false);
    fn(value);
  };

  return (
    <div ref={ref} className="relative">
      <button type="button" disabled={disabled} onClick={() => setOpen((v) => !v)} title="Emoji, stickers and GIFs" aria-expanded={open}
        className="p-1.5 text-ink/40 hover:bg-ink/5 hover:text-brand-500 disabled:opacity-40">
        <Smile size={16} />
      </button>

      {open && (
        <div className="absolute bottom-full right-0 z-30 mb-2 flex h-80 w-72 max-w-[75vw] flex-col border border-fold-line bg-paper shadow-xl">
          <div className="min-h-0 flex-1 overflow-y-auto p-2">
            {tab === "Emoji" && (
              <>
                <div className="mb-2 flex justify-between">
                  {CATEGORIES.map((c) => (
                    <button key={c.id} type="button" title={c.label} data-active={category === c.id} onClick={() => setCategory(c.id)} className="fold-tab flex-1 py-1">
                      {c.icon}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-0.5">
                  {CATEGORIES.find((c) => c.id === category).emojis.map((e) => (
                    <button key={e} type="button" onClick={() => onEmoji(e)} className="p-1 text-xl hover:bg-ink/10">{e}</button>
                  ))}
                </div>
              </>
            )}

            {tab === "Stickers" &&
              (sheet ? (
                <div className="grid grid-cols-4 gap-1.5">
                  {STICKERS.map((s, index) => (
                    <button key={s.id} type="button" title={s.label} onClick={pickAndClose(onSticker, { sheet, index })} className="p-0.5 hover:bg-ink/5">
                      <StickerImage sticker={{ sheet, index }} size={56} />
                    </button>
                  ))}
                </div>
              ) : (
                <p className="py-6 text-center text-sm text-ink/60">
                  No stickers yet. <Link to="/avatar" className="font-semibold text-brand-500 hover:underline">Create your avatar</Link>
                </p>
              ))}

            {tab === "GIFs" && (
              <>
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search GIFs…" maxLength={80}
                  className="clip-fold-sm mb-2 w-full border border-fold-line bg-fold-void px-3 py-1 text-sm outline-none" />
                {status && <p className="py-2 text-center text-xs text-ink/50">{status}</p>}
                <div className="columns-2 gap-1.5">
                  {gifs.map((g) => (
                    <button key={g.id} type="button" title={g.title} onClick={pickAndClose(onGif, g.url)} className="mb-1.5 block w-full">
                      <img src={g.preview} alt={g.title || "GIF"} loading="lazy" className="block w-full" />
                    </button>
                  ))}
                </div>
                <p className="text-right text-[10px] uppercase text-ink/30">Powered by GIPHY</p>
              </>
            )}
          </div>

          <div className="flex border-t border-fold-line">
            {TABS.map((t) => (
              <button key={t} type="button" data-active={tab === t} onClick={() => setTab(t)} className="fold-tab flex-1 py-2 text-xs font-semibold">
                {t}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
