import { useRef, useState } from "react";
import { ImageUp, Type } from "lucide-react";
import Button from "../common/Button";
import Modal from "../common/Modal";
import { statusApi } from "../../api/status";
import { uploadsApi } from "../../api/uploads";

const BACKGROUNDS = ["#A9713E", "#8F5A2E", "#4A3624", "#6B4226", "#2E7D32", "#1565C0", "#6A1B9A", "#AD1457"];
const ACCEPTED_TYPES = "image/jpeg,image/png,image/gif";

export default function CreateStatusModal({ isOpen, onClose, onCreated }) {
  const [mode, setMode] = useState("text"); // "text" | "image"
  const [text, setText] = useState("");
  const [background, setBackground] = useState(BACKGROUNDS[0]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);

  function reset() {
    setMode("text");
    setText("");
    setBackground(BACKGROUNDS[0]);
    setError("");
  }

  function handleClose() {
    reset();
    onClose();
  }

  async function handleImageSelected(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setError("");
    setUploading(true);
    try {
      const url = await uploadsApi.uploadImage(file);
      const status = await statusApi.create({ type: "image", content: url });
      onCreated(status);
      handleClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }

  async function handlePostText() {
    if (!text.trim()) return;
    setSubmitting(true);
    setError("");
    try {
      const status = await statusApi.create({ type: "text", content: text.trim(), backgroundColor: background });
      onCreated(status);
      handleClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Add to your status" size="sm">
      <div className="flex gap-2 border-b border-ink/10 pb-3">
        <button
          onClick={() => setMode("text")}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-md py-2 text-sm font-medium ${
            mode === "text" ? "bg-brand-50 text-brand-600" : "text-ink/50 hover:bg-ink/5"
          }`}
        >
          <Type size={14} /> Text
        </button>
        <button
          onClick={() => setMode("image")}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-md py-2 text-sm font-medium ${
            mode === "image" ? "bg-brand-50 text-brand-600" : "text-ink/50 hover:bg-ink/5"
          }`}
        >
          <ImageUp size={14} /> Photo
        </button>
      </div>

      {mode === "text" ? (
        <div className="mt-4 flex flex-col gap-3">
          <div
            className="flex h-40 items-center justify-center rounded-lg p-4 text-center text-lg font-semibold text-white"
            style={{ background }}
          >
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="What's happening?"
              maxLength={140}
              rows={3}
              className="w-full resize-none border-none bg-transparent text-center text-white placeholder-white/70 outline-none"
              autoFocus
            />
          </div>

          <div className="flex justify-center gap-2">
            {BACKGROUNDS.map((color) => (
              <button
                key={color}
                onClick={() => setBackground(color)}
                className={`h-7 w-7 rounded-full ${background === color ? "ring-2 ring-brand-500 ring-offset-2" : ""}`}
                style={{ background: color }}
              />
            ))}
          </div>

          {error && <p className="text-xs text-red-600">{error}</p>}

          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={handleClose}>
              Cancel
            </Button>
            <Button onClick={handlePostText} disabled={!text.trim() || submitting}>
              {submitting ? "Posting..." : "Post status"}
            </Button>
          </div>
        </div>
      ) : (
        <div className="mt-4 flex flex-col items-center gap-3">
          <p className="text-sm text-ink/50">Disappears after 24 hours, just like a photo status.</p>
          <input ref={fileInputRef} type="file" accept={ACCEPTED_TYPES} hidden onChange={handleImageSelected} />
          <Button onClick={() => fileInputRef.current?.click()} disabled={uploading}>
            <ImageUp size={16} /> {uploading ? "Uploading..." : "Choose a photo"}
          </Button>
          {error && <p className="text-xs text-red-600">{error}</p>}
        </div>
      )}
    </Modal>
  );
}
