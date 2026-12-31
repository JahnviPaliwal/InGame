import { MediaItem } from "./PostMedia";
import { useRef, useState } from "react";
import { Image as ImageIcon, X } from "lucide-react";
import Avatar from "../common/Avatar";
import Button from "../common/Button";
import Card from "../common/Card";
import Modal from "../common/Modal";
import Textarea from "../common/Textarea";
import { useOwnProfile } from "../../context/OwnProfileContext";
import { postsApi } from "../../api/posts";
import { uploadsApi } from "../../api/uploads";

const ACCEPTED_TYPES = "image/jpeg,image/png,image/gif,video/mp4,video/webm";
const MAX_ITEMS = 10;

export default function CreatePost({ onCreated }) {
  const { profile } = useOwnProfile();
  const [isOpen, setIsOpen] = useState(false);
  const [content, setContent] = useState("");
  const [imageUrls, setImageUrls] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef(null);

  const canPost = (content.trim().length > 0 || imageUrls.length > 0) && !uploading;

  function reset() {
    setContent("");
    setImageUrls([]);
    setError("");
  }

  async function handleFilesSelected(e) {
    const files = Array.from(e.target.files || []);
    e.target.value = ""; // allow re-selecting the same file later
    if (files.length === 0) return;

    setError(files.length + imageUrls.length > MAX_ITEMS ? `A post can hold up to ${MAX_ITEMS} photos or videos` : "");
    setUploading(true);
    try {
      for (const file of files.slice(0, MAX_ITEMS - imageUrls.length)) {
        const url = file.type.startsWith("video/") ? await uploadsApi.uploadVideo(file) : await uploadsApi.uploadImage(file);
        setImageUrls((prev) => [...prev, url]);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }

  function removeImage(index) {
    setImageUrls((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit() {
    if (!canPost) return;
    setSubmitting(true);
    try {
      const post = await postsApi.create(content.trim(), imageUrls);
      reset();
      setIsOpen(false);
      onCreated(post);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <Card className="card-rect p-4">
        <button
          onClick={() => setIsOpen(true)}
          className="flex w-full items-center gap-3 clip-fold-sm border border-fold-line bg-fold-void px-4 py-2.5 text-left text-sm text-ink/50 hover:bg-ink/[0.03]"
        >
          <Avatar src={profile?.photoUrl} name={profile?.name || "You"} size="sm" />
          Start a post
        </button>
      </Card>

      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Create a post">
        <div className="flex gap-3">
          <Avatar src={profile?.photoUrl} name={profile?.name || "You"} />
          <div>
            <p className="font-semibold">{profile?.name}</p>
            <p className="text-xs text-ink/50">{profile?.headline}</p>
          </div>
        </div>

        <Textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Share an update, article, or achievement..."
          rows={5}
          className="mt-3 w-full border-none bg-ink/[0.03] focus:ring-0 focus:border-transparent"
          autoFocus
        />

        {imageUrls.length > 0 && (
          <div className="mt-3 grid grid-cols-3 gap-2">
            {imageUrls.map((url, i) => (
              <div key={url + i} className="relative aspect-square overflow-hidden bg-black">
                <MediaItem url={url} className="h-full w-full object-contain" />
                <button
                  onClick={() => removeImage(i)}
                  className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white hover:bg-black/80"
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        )}

        {error && <p className="mt-2 text-xs text-red-400">{error}</p>}

        <div className="mt-3">
          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPTED_TYPES}
            multiple
            hidden
            onChange={handleFilesSelected}
          />
          <Button
            variant="secondary"
            size="sm"
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
          >
            <ImageIcon size={16} /> {uploading ? "Uploading..." : "Add photos / videos"}
          </Button>
          <span className="ml-2 text-xs text-ink/40">Up to 10. Images 8MB, MP4/WebM 50MB</span>
        </div>

        <div className="mt-4 flex justify-end gap-2">
          <Button
            variant="ghost"
            onClick={() => {
              reset();
              setIsOpen(false);
            }}
          >
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!canPost || submitting}>
            {submitting ? "Posting..." : "Post"}
          </Button>
        </div>
      </Modal>
    </>
  );
}
