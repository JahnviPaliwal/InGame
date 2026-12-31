import { useEffect, useRef, useState } from "react";
import { Mic, Paperclip, Send, Square, X } from "lucide-react";
import Avatar from "../common/Avatar";
import AudioPlayer from "./AudioPlayer";
import StickerImage from "../stickers/StickerImage";
import MediaPicker from "./MediaPicker";
import { ImageThumb } from "./CommentMedia";
import { useOwnProfile } from "../../context/OwnProfileContext";
import { postsApi } from "../../api/posts";
import { peopleApi } from "../../api/people";
import { uploadsApi } from "../../api/uploads";

const IMAGE_TYPES = "image/jpeg,image/png,image/gif";
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const MAX_AUDIO_BYTES = 15 * 1024 * 1024;
const MAX_MEDIA_PER_COMMENT = 6;
const MAX_RECORD_SECONDS = 180;

function pickRecorderMime() {
  if (typeof MediaRecorder === "undefined") return "";
  const candidates = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"];
  return candidates.find((t) => MediaRecorder.isTypeSupported(t)) || "";
}

function formatClock(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = String(totalSeconds % 60).padStart(2, "0");
  return `${m}:${s}`;
}

// Finds an in-progress "@query" right before the caret. The "@" must start
// the text or follow whitespace, and a name that was already picked from the
// list (and so is already a finished tag) doesn't re-open the picker.
function findMentionQuery(text, caret, pickedNames) {
  const before = text.slice(0, caret);
  const at = before.lastIndexOf("@");
  if (at === -1) return null;
  if (at > 0 && !/\s/.test(before[at - 1])) return null;
  const query = before.slice(at + 1);
  if (query.length > 30 || query.includes("\n") || (query.match(/ /g) || []).length > 2) return null;
  const typed = before.slice(at);
  if (pickedNames.some((name) => typed.startsWith(`@${name}`))) return null;
  return { start: at, query };
}

/**
 * Comment box used for both top-level comments and replies.
 * - text with @tags (pick from the list that opens when you type "@")
 * - emoji, sticker and GIF picker, image attachments, and voice recording
 */
export default function CommentComposer({
  postId,
  parentId = null,
  initialMention = null, // { _id, name } pre-filled when replying
  autoFocus = false,
  compact = false,
  placeholder = "Add a comment...",
  onSubmitted,
  onCancel,
}) {
  const { profile: me } = useOwnProfile();

  const [text, setText] = useState(initialMention ? `@${initialMention.name} ` : "");
  const [mentions, setMentions] = useState(initialMention ? [initialMention] : []);
  const [images, setImages] = useState([]);
  const [audio, setAudio] = useState([]);
  const [sticker, setSticker] = useState(null); // { sheet, index } — one per comment
  const [uploads, setUploads] = useState(0);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const [mentionCtx, setMentionCtx] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [activeIdx, setActiveIdx] = useState(0);

  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  const inputRef = useRef(null);
  const imageInputRef = useRef(null);
  const recorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const discardRef = useRef(false);

  const uploading = uploads > 0;
  const canSubmit =
    (text.trim().length > 0 || images.length > 0 || audio.length > 0 || sticker) && !uploading && !sending && !recording;

  useEffect(() => {
    if (autoFocus && inputRef.current) {
      const el = inputRef.current;
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
    }
  }, [autoFocus]);

  // Never leave the microphone open if the box unmounts mid-recording.
  useEffect(
    () => () => {
      discardRef.current = true;
      clearInterval(timerRef.current);
      if (recorderRef.current && recorderRef.current.state !== "inactive") recorderRef.current.stop();
      streamRef.current?.getTracks().forEach((t) => t.stop());
    },
    []
  );

  useEffect(() => {
    if (recording && elapsed >= MAX_RECORD_SECONDS) stopRecording(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [elapsed, recording]);

  // Debounced @-name lookup.
  const mentionQuery = mentionCtx ? mentionCtx.query.trim() : null;
  useEffect(() => {
    if (mentionQuery === null) {
      setSuggestions([]);
      return undefined;
    }
    let cancelled = false;
    const t = setTimeout(async () => {
      try {
        const res = await peopleApi.mentions(mentionQuery);
        if (!cancelled) {
          setSuggestions(res.data);
          setActiveIdx(0);
        }
      } catch {
        if (!cancelled) setSuggestions([]);
      }
    }, 150);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [mentionQuery]);

  function refreshMention(el) {
    setMentionCtx(findMentionQuery(el.value, el.selectionStart ?? el.value.length, mentions.map((m) => m.name)));
  }

  function handleChange(e) {
    setText(e.target.value);
    refreshMention(e.target);
  }

  function pickSuggestion(user) {
    if (!mentionCtx) return;
    const el = inputRef.current;
    const caret = el?.selectionStart ?? text.length;
    const before = text.slice(0, mentionCtx.start);
    const after = text.slice(caret);
    const inserted = `@${user.name} `;
    setText(`${before}${inserted}${after}`);
    setMentions((prev) => (prev.some((m) => m._id === user._id) ? prev : [...prev, { _id: user._id, name: user.name }]));
    setMentionCtx(null);
    setSuggestions([]);
    requestAnimationFrame(() => {
      if (!el) return;
      el.focus();
      const pos = before.length + inserted.length;
      el.setSelectionRange(pos, pos);
    });
  }

  function insertEmoji(emoji) {
    const el = inputRef.current;
    const start = el?.selectionStart ?? text.length;
    const end = el?.selectionEnd ?? start;
    setText((t) => (t.slice(0, start) + emoji + t.slice(end)).slice(0, 2000));
    requestAnimationFrame(() => el?.setSelectionRange(start + emoji.length, start + emoji.length));
  }

  function handleKeyDown(e) {
    const pickerOpen = mentionCtx && suggestions.length > 0;
    if (pickerOpen) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIdx((i) => (i + 1) % suggestions.length);
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIdx((i) => (i - 1 + suggestions.length) % suggestions.length);
        return;
      }
      if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault();
        pickSuggestion(suggestions[activeIdx]);
        return;
      }
    }
    if (e.key === "Escape") {
      if (mentionCtx) setMentionCtx(null);
      else if (onCancel) onCancel();
      return;
    }
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit();
    }
  }

  async function uploadAll(files, { maxBytes, label, upload, current, setList }) {
    if (files.length === 0) return;
    setError("");
    if (current.length + files.length > MAX_MEDIA_PER_COMMENT) {
      setError(`You can attach up to ${MAX_MEDIA_PER_COMMENT} ${label} per comment`);
      return;
    }
    const tooBig = files.find((f) => f.size > maxBytes);
    if (tooBig) {
      setError(`"${tooBig.name}" is larger than ${Math.round(maxBytes / 1024 / 1024)}MB`);
      return;
    }
    setUploads((n) => n + 1);
    try {
      for (const file of files) {
        const url = await upload(file);
        setList((prev) => [...prev, url]);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setUploads((n) => n - 1);
    }
  }

  function onImagesPicked(e) {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    uploadAll(files, {
      maxBytes: MAX_IMAGE_BYTES,
      label: "images",
      upload: uploadsApi.uploadImage,
      current: images,
      setList: setImages,
    });
  }

  async function startRecording() {
    setError("");
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setError("Voice recording isn't supported in this browser (it also needs https or localhost)");
      return;
    }
    if (audio.length >= MAX_MEDIA_PER_COMMENT) {
      setError(`You can attach up to ${MAX_MEDIA_PER_COMMENT} audio clips per comment`);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mimeType = pickRecorderMime();
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      recorderRef.current = recorder;
      chunksRef.current = [];
      discardRef.current = false;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        clearInterval(timerRef.current);
        setRecording(false);
        if (discardRef.current || chunksRef.current.length === 0) return;

        const baseType = (recorder.mimeType || mimeType || "audio/webm").split(";")[0];
        const ext = baseType.includes("mp4") ? "m4a" : baseType.includes("ogg") ? "ogg" : "webm";
        const file = new File([new Blob(chunksRef.current, { type: baseType })], `recording-${Date.now()}.${ext}`, {
          type: baseType,
        });
        uploadAll([file], {
          maxBytes: MAX_AUDIO_BYTES,
          label: "audio clips",
          upload: uploadsApi.uploadAudio,
          current: [],
          setList: setAudio,
        });
      };

      recorder.start();
      setElapsed(0);
      setRecording(true);
      timerRef.current = setInterval(() => setElapsed((s) => s + 1), 1000);
    } catch (err) {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      setError(
        err?.name === "NotAllowedError"
          ? "Microphone access was blocked — allow it in your browser's site settings"
          : err?.name === "NotFoundError"
          ? "No microphone was found"
          : "Couldn't start recording"
      );
    }
  }

  function stopRecording(save) {
    discardRef.current = !save;
    if (recorderRef.current && recorderRef.current.state !== "inactive") recorderRef.current.stop();
  }

  async function submit() {
    if (!canSubmit) return;
    setSending(true);
    setError("");
    try {
      const content = text.trim();
      const comment = await postsApi.addComment(postId, {
        content,
        images,
        audio,
        sticker,
        parentId,
        mentions: mentions.filter((m) => content.includes(`@${m.name}`)).map((m) => m._id),
      });
      setText("");
      setMentions([]);
      setImages([]);
      setAudio([]);
      setSticker(null);
      setMentionCtx(null);
      onSubmitted?.(comment);
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  const iconBtn =
    "rounded-full p-1.5 text-ink/40 hover:bg-ink/5 hover:text-ink/70 disabled:opacity-40 disabled:hover:bg-transparent";

  return (
    <div className="flex gap-2">
      <Avatar src={me?.photoUrl} name={me?.name || "You"} size="sm" />
      <div className="min-w-0 flex-1">
        {sticker && (
          <div className="relative mb-1.5 w-fit">
            <StickerImage sticker={sticker} size={72} />
            <button
              type="button"
              onClick={() => setSticker(null)}
              title="Remove sticker"
              className="absolute -right-1 -top-1 rounded-full bg-black/60 p-0.5 text-white hover:bg-black/80"
            >
              <X size={10} />
            </button>
          </div>
        )}

        {(images.length > 0 || audio.length > 0) && (
          <div className="mb-1.5 flex flex-col gap-1.5">
            {images.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {images.map((url, i) => (
                  <ImageThumb key={url + i} url={url} onRemove={() => setImages((prev) => prev.filter((_, idx) => idx !== i))} />
                ))}
              </div>
            )}
            {audio.map((url, i) => (
              <div key={url + i} className="flex items-center gap-1.5">
                <AudioPlayer src={url} />
                <button
                  type="button"
                  onClick={() => setAudio((prev) => prev.filter((_, idx) => idx !== i))}
                  title="Remove audio"
                  className="rounded-full bg-black/60 p-1 text-white hover:bg-black/80"
                >
                  <X size={10} />
                </button>
              </div>
            ))}
          </div>
        )}

        {error && <p className="mb-1 text-xs text-red-400">{error}</p>}

        {recording ? (
          <div className="flex items-center gap-2 rounded-full border border-red-500/40 bg-red-500/10 px-3 py-1.5 text-sm text-red-400">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-red-500" />
            <span className="tabular-nums">
              {formatClock(elapsed)} / {formatClock(MAX_RECORD_SECONDS)}
            </span>
            <span className="flex-1 text-xs text-red-500">Recording…</span>
            <button
              type="button"
              onClick={() => stopRecording(false)}
              title="Discard recording"
              className="rounded-full p-1 hover:bg-red-500/20"
            >
              <X size={16} />
            </button>
            <button
              type="button"
              onClick={() => stopRecording(true)}
              title="Stop and attach"
              className="rounded-full bg-red-500 p-1.5 text-white hover:bg-red-600"
            >
              <Square size={12} fill="currentColor" />
            </button>
          </div>
        ) : (
          <div className="relative flex items-center gap-1">
            {mentionCtx && suggestions.length > 0 && (
              <ul className="absolute bottom-full left-0 z-20 mb-1 max-h-60 w-64 max-w-full overflow-auto border border-ink/10 bg-paper py-1 shadow-lg">
                {suggestions.map((user, i) => (
                  <li key={user._id}>
                    <button
                      type="button"
                      // mousedown, not click: keeps focus (and the caret) in the input
                      onMouseDown={(e) => {
                        e.preventDefault();
                        pickSuggestion(user);
                      }}
                      onMouseEnter={() => setActiveIdx(i)}
                      className={`flex w-full items-center gap-2 px-3 py-1.5 text-left ${i === activeIdx ? "bg-ink/5" : ""}`}
                    >
                      <Avatar userId={user._id} src={user.photoUrl} name={user.name} size="sm" />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium">{user.name}</span>
                        {user.headline && <span className="block truncate text-xs text-ink/50">{user.headline}</span>}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <input
              ref={inputRef}
              value={text}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              onClick={(e) => refreshMention(e.target)}
              onBlur={() => setTimeout(() => setMentionCtx(null), 100)}
              placeholder={placeholder}
              maxLength={2000}
              className={`min-w-0 flex-1 clip-fold-sm border border-fold-line bg-fold-void px-3 outline-none focus:border-brand-500 ${
                compact ? "py-1 text-sm" : "py-1.5 text-sm"
              }`}
            />

            <input ref={imageInputRef} type="file" accept={IMAGE_TYPES} multiple hidden onChange={onImagesPicked} />

            <MediaPicker
              disabled={sending}
              onEmoji={insertEmoji}
              onSticker={setSticker}
              onGif={(url) => setImages((prev) => (prev.length < MAX_MEDIA_PER_COMMENT ? [...prev, url] : prev))}
            />
            <button type="button" className={iconBtn} disabled={uploading} onClick={() => imageInputRef.current?.click()} title="Send an image from your device">
              <Paperclip size={16} />
            </button>
            <button type="button" className={iconBtn} disabled={uploading || sending} onClick={startRecording} title="Record a voice message">
              <Mic size={16} />
            </button>

            {uploading && <span className="text-xs text-ink/40">Uploading…</span>}
            <button
              type="button"
              onClick={submit}
              disabled={!canSubmit}
              title="Post comment"
              className="rounded-full p-1.5 text-brand-500 hover:bg-brand-500/10 disabled:text-ink/20 disabled:hover:bg-transparent"
            >
              <Send size={16} />
            </button>
          </div>
        )}

        {onCancel && !recording && (
          <button type="button" onClick={onCancel} className="mt-1 text-xs text-ink/50 hover:underline">
            Cancel
          </button>
        )}
      </div>
    </div>
  );
}
