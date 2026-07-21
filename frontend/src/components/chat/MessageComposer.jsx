import { useRef, useState } from "react";
import {
  Camera,
  File as FileIcon,
  Mic,
  Paperclip,
  Send,
  Smile,
  Square,
  X,
} from "lucide-react";
import Avatar from "../common/Avatar";
import EmojiPicker from "./EmojiPicker";
import CameraCaptureModal from "./CameraCaptureModal";
import { chatApi } from "../../api/chat";
import { uploadsApi } from "../../api/uploads";

function AttachmentPreview({ attachment, onRemove }) {
  return (
    <div className="relative flex items-center gap-2 rounded-md border border-ink/10 bg-paper p-1.5 pr-2">
      {attachment.type === "image" ? (
        <img src={attachment.url} alt="" className="h-10 w-10 rounded object-cover" />
      ) : attachment.type === "video" ? (
        <video src={attachment.url} className="h-10 w-10 rounded object-cover" />
      ) : (
        <div className="flex h-10 w-10 items-center justify-center rounded bg-ink/5">
          <FileIcon size={16} className="text-ink/40" />
        </div>
      )}
      <span className="max-w-[100px] truncate text-xs text-ink/60">{attachment.name}</span>
      <button onClick={onRemove} className="rounded-full p-0.5 text-ink/40 hover:bg-ink/10">
        <X size={12} />
      </button>
    </div>
  );
}

export default function MessageComposer({ conversationId, participants, disabled, replyingTo, onCancelReply, onSent }) {
  const [text, setText] = useState("");
  const [attachments, setAttachments] = useState([]);
  const [mentionIds, setMentionIds] = useState(new Set());
  const [uploading, setUploading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const [showEmoji, setShowEmoji] = useState(false);
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [showCamera, setShowCamera] = useState(false);

  const [mentionQuery, setMentionQuery] = useState(null);

  const [recording, setRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const recorderRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);

  const fileInputRef = useRef(null);

  const canSend = (text.trim().length > 0 || attachments.length > 0) && !uploading && !recording;

  const mentionCandidates =
    mentionQuery !== null
      ? participants.filter((p) => p.name.toLowerCase().startsWith(mentionQuery.toLowerCase())).slice(0, 5)
      : [];

  function handleTextChange(e) {
    const value = e.target.value;
    setText(value);

    const cursor = e.target.selectionStart;
    const upToCursor = value.slice(0, cursor);
    const match = upToCursor.match(/@(\w*)$/);
    setMentionQuery(match ? match[1] : null);
  }

  function pickMention(person) {
    const cursor = text.length; // simple: assume mention is being typed at the end
    const upToAt = text.replace(/@(\w*)$/, "");
    setText(`${upToAt}@${person.name} `);
    setMentionIds((prev) => new Set(prev).add(person._id));
    setMentionQuery(null);
  }

  function insertEmoji(emoji) {
    setText((prev) => prev + emoji);
  }

  async function uploadAndAttach(file) {
    setError("");
    setUploading(true);
    try {
      const uploaded = await uploadsApi.uploadFile(file);
      setAttachments((prev) => [...prev, uploaded]);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }

  function handleFilesSelected(e) {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    setShowAttachMenu(false);
    files.forEach(uploadAndAttach);
  }

  function removeAttachment(index) {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  }

  async function startRecording() {
    setError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => chunksRef.current.push(e.data);
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        clearInterval(timerRef.current);
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        const file = new File([blob], `voice-note-${Date.now()}.webm`, { type: "audio/webm" });
        await uploadAndAttach(file);
      };
      recorder.start();
      recorderRef.current = recorder;
      setRecording(true);
      setRecordSeconds(0);
      timerRef.current = setInterval(() => setRecordSeconds((s) => s + 1), 1000);
    } catch {
      setError("Couldn't access your microphone. Check your browser's permission settings.");
    }
  }

  function stopRecording() {
    recorderRef.current?.stop();
    setRecording(false);
  }

  async function handleSend() {
    if (!canSend) return;
    setSending(true);
    setError("");
    try {
      const message = await chatApi.sendMessage(conversationId, {
        content: text.trim(),
        attachments,
        replyTo: replyingTo?._id,
        mentions: Array.from(mentionIds),
      });
      onSent(message);
      setText("");
      setAttachments([]);
      setMentionIds(new Set());
      onCancelReply();
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  if (disabled) {
    return (
      <div className="border-t border-ink/10 p-3 text-center text-sm text-ink/50">
        You can't send messages in this conversation right now.
      </div>
    );
  }

  return (
    <div className="border-t border-ink/10">
      {replyingTo && (
        <div className="flex items-center justify-between border-b border-ink/10 bg-ink/[0.02] px-3 py-1.5 text-xs">
          <span className="text-ink/60">
            Replying to <span className="font-medium">{replyingTo.sender?.name}</span>
            {replyingTo.content ? `: ${replyingTo.content.slice(0, 60)}` : " (attachment)"}
          </span>
          <button onClick={onCancelReply} className="rounded-full p-1 hover:bg-ink/10">
            <X size={12} />
          </button>
        </div>
      )}

      {attachments.length > 0 && (
        <div className="flex flex-wrap gap-2 border-b border-ink/10 p-2">
          {attachments.map((att, i) => (
            <AttachmentPreview key={i} attachment={att} onRemove={() => removeAttachment(i)} />
          ))}
        </div>
      )}

      {error && <p className="px-3 pt-1 text-xs text-red-600">{error}</p>}

      <div className="relative flex items-center gap-1.5 p-3">
        {mentionQuery !== null && mentionCandidates.length > 0 && (
          <div className="absolute bottom-full left-3 mb-1 w-56 overflow-hidden rounded-lg border border-ink/10 bg-paper shadow-lg">
            {mentionCandidates.map((p) => (
              <button
                key={p._id}
                onClick={() => pickMention(p)}
                className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-ink/5"
              >
                <Avatar src={p.photoUrl} name={p.name} size="sm" />
                {p.name}
              </button>
            ))}
          </div>
        )}

        {showEmoji && (
          <div className="absolute bottom-full left-0 mb-2">
            <EmojiPicker onSelect={insertEmoji} />
          </div>
        )}

        {showAttachMenu && (
          <div className="absolute bottom-full left-10 mb-2 w-56 overflow-hidden rounded-lg border border-ink/10 bg-paper shadow-lg">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-ink/5"
            >
              <Paperclip size={14} /> Photo, video, or file
            </button>
            <button
              onClick={() => {
                setShowAttachMenu(false);
                setShowCamera(true);
              }}
              className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-ink/5"
            >
              <Camera size={14} /> Take a photo
            </button>
          </div>
        )}

        <input ref={fileInputRef} type="file" multiple hidden onChange={handleFilesSelected} />

        <button
          onClick={() => {
            setShowAttachMenu((v) => !v);
            setShowEmoji(false);
          }}
          className="shrink-0 rounded-full p-2 text-ink/50 hover:bg-ink/5"
          title="Attach"
        >
          <Paperclip size={18} />
        </button>

        <button
          onClick={() => {
            setShowEmoji((v) => !v);
            setShowAttachMenu(false);
          }}
          className="shrink-0 rounded-full p-2 text-ink/50 hover:bg-ink/5"
          title="Emoji"
        >
          <Smile size={18} />
        </button>

        {recording ? (
          <div className="flex flex-1 items-center gap-2 rounded-full bg-red-50 px-4 py-2 text-sm text-red-600">
            <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" />
            Recording... {String(Math.floor(recordSeconds / 60)).padStart(2, "0")}:
            {String(recordSeconds % 60).padStart(2, "0")}
          </div>
        ) : (
          <input
            value={text}
            onChange={handleTextChange}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && (e.preventDefault(), handleSend())}
            placeholder="Write a message... (@ to mention)"
            className="flex-1 rounded-full border border-ink/10 px-4 py-2 text-sm outline-none focus:border-brand-500"
          />
        )}

        <button
          onClick={recording ? stopRecording : startRecording}
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
            recording ? "bg-red-600 text-white" : "text-ink/50 hover:bg-ink/5"
          }`}
          title={recording ? "Stop recording" : "Record a voice message"}
        >
          {recording ? <Square size={16} /> : <Mic size={18} />}
        </button>

        <button
          onClick={handleSend}
          disabled={!canSend || sending}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-500 text-white disabled:opacity-50"
        >
          <Send size={16} />
        </button>
      </div>

      <CameraCaptureModal isOpen={showCamera} onClose={() => setShowCamera(false)} onCapture={uploadAndAttach} />
    </div>
  );
}
