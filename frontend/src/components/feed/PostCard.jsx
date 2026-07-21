import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  MessageCircle,
  MoreHorizontal,
  Share2,
  ThumbsUp,
  Trash2,
  Pencil,
  Image as ImageIcon,
  X,
} from "lucide-react";
import clsx from "clsx";
import Avatar from "../common/Avatar";
import Button from "../common/Button";
import Card from "../common/Card";
import Textarea from "../common/Textarea";
import CommentItem from "./CommentItem";
import { useOwnProfile } from "../../context/OwnProfileContext";
import { postsApi } from "../../api/posts";
import { uploadsApi } from "../../api/uploads";

const ACCEPTED_TYPES = "image/jpeg,image/png,image/gif";

function timeAgo(dateString) {
  const seconds = Math.floor((Date.now() - new Date(dateString).getTime()) / 1000);
  const units = [
    [31536000, "y"], [2592000, "mo"], [86400, "d"], [3600, "h"], [60, "m"],
  ];
  for (const [secondsInUnit, label] of units) {
    const value = Math.floor(seconds / secondsInUnit);
    if (value >= 1) return `${value}${label}`;
  }
  return "now";
}

export default function PostCard({ post, onChange, onDelete }) {
  const { profile: me } = useOwnProfile();

  const [showComments, setShowComments] = useState(false);
  const [commentDraft, setCommentDraft] = useState("");
  const [commentImages, setCommentImages] = useState([]);
  const [uploadingComment, setUploadingComment] = useState(false);
  const [commentError, setCommentError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editDraft, setEditDraft] = useState(post.content);
  const [busy, setBusy] = useState(false);
  const fileInputRef = useRef(null);

  const isOwnPost = me?._id === post.author?._id;
  const canSubmitComment = (commentDraft.trim().length > 0 || commentImages.length > 0) && !uploadingComment;

  async function toggleLike() {
    const result = await postsApi.toggleLike(post._id);
    onChange({ ...post, likedByMe: result.liked, likeCount: result.likeCount });
  }

  async function handleCommentFilesSelected(e) {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (files.length === 0) return;

    setCommentError("");
    setUploadingComment(true);
    try {
      for (const file of files) {
        const url = await uploadsApi.uploadImage(file);
        setCommentImages((prev) => [...prev, url]);
      }
    } catch (err) {
      setCommentError(err.message);
    } finally {
      setUploadingComment(false);
    }
  }

  async function submitComment() {
    if (!canSubmitComment) return;
    setBusy(true);
    try {
      const comment = await postsApi.addComment(post._id, commentDraft.trim(), commentImages);
      onChange({ ...post, comments: [...post.comments, comment], commentCount: post.commentCount + 1 });
      setCommentDraft("");
      setCommentImages([]);
    } finally {
      setBusy(false);
    }
  }

  async function saveEdit() {
    if (!editDraft.trim()) return;
    setBusy(true);
    try {
      const updated = await postsApi.update(post._id, { content: editDraft.trim() });
      onChange(updated);
      setIsEditing(false);
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    await postsApi.remove(post._id);
    onDelete(post._id);
  }

  return (
    <Card className="p-4">
      <div className="flex items-start justify-between">
        <div className="flex gap-3">
          <Link to={`/profile/${post.author?._id}`}>
            <Avatar src={post.author?.photoUrl} name={post.author?.name || "User"} />
          </Link>
          <div>
            <Link to={`/profile/${post.author?._id}`} className="font-semibold leading-tight hover:underline">
              {post.author?.name}
            </Link>
            <p className="text-xs text-ink/50">{post.author?.headline}</p>
            <p className="text-xs text-ink/40">{timeAgo(post.createdAt)} ago</p>
          </div>
        </div>

        {isOwnPost && (
          <div className="relative">
            <button onClick={() => setMenuOpen((v) => !v)} className="rounded-full p-1.5 text-ink/50 hover:bg-ink/5">
              <MoreHorizontal size={18} />
            </button>
            {menuOpen && (
              <div className="absolute right-0 z-10 mt-1 w-36 rounded-md border border-ink/10 bg-paper py-1 shadow-lg">
                <button
                  onClick={() => {
                    setIsEditing(true);
                    setMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-ink/5"
                >
                  <Pencil size={14} /> Edit post
                </button>
                <button
                  onClick={handleDelete}
                  className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                >
                  <Trash2 size={14} /> Delete post
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {isEditing ? (
        <div className="mt-3 flex flex-col gap-2">
          <Textarea value={editDraft} onChange={(e) => setEditDraft(e.target.value)} rows={3} />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setIsEditing(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={saveEdit} disabled={busy}>
              Save
            </Button>
          </div>
        </div>
      ) : (
        <p className="mt-3 whitespace-pre-wrap text-sm text-ink/90">{post.content}</p>
      )}

      {post.images.length > 0 && (
        <div className={clsx("mt-3 grid gap-1", post.images.length > 1 ? "grid-cols-2" : "grid-cols-1")}>
          {post.images.map((url, i) => (
            <img key={i} src={url} alt="" className="max-h-96 w-full rounded-md object-cover" />
          ))}
        </div>
      )}

      <div className="mt-3 flex items-center justify-between text-xs text-ink/50">
        <span>{post.likeCount} likes</span>
        <span>{post.commentCount} comments</span>
      </div>

      <div className="mt-2 flex border-t border-ink/10 pt-1 text-sm font-medium text-ink/60">
        <button
          onClick={toggleLike}
          className={clsx(
            "flex flex-1 items-center justify-center gap-2 rounded-md py-2 hover:bg-ink/5",
            post.likedByMe && "text-brand-500"
          )}
        >
          <ThumbsUp size={18} fill={post.likedByMe ? "currentColor" : "none"} /> Like
        </button>
        <button
          onClick={() => setShowComments((v) => !v)}
          className="flex flex-1 items-center justify-center gap-2 rounded-md py-2 hover:bg-ink/5"
        >
          <MessageCircle size={18} /> Comment
        </button>
        <button className="flex flex-1 items-center justify-center gap-2 rounded-md py-2 hover:bg-ink/5">
          <Share2 size={18} /> Share
        </button>
      </div>

      {showComments && (
        <div className="mt-3 flex flex-col gap-3 border-t border-ink/10 pt-3">
          {post.comments.map((comment) => (
            <CommentItem key={comment._id} comment={comment} />
          ))}

          <div className="flex gap-2">
            <Avatar src={me?.photoUrl} name={me?.name || "You"} size="sm" />
            <div className="flex-1">
              {commentImages.length > 0 && (
                <div className="mb-1.5 flex flex-wrap gap-1.5">
                  {commentImages.map((url, i) => (
                    <div key={url + i} className="relative">
                      <img src={url} alt="" className="h-12 w-12 rounded-md object-cover" />
                      <button
                        onClick={() => setCommentImages((prev) => prev.filter((_, idx) => idx !== i))}
                        className="absolute -right-1 -top-1 rounded-full bg-black/60 p-0.5 text-white hover:bg-black/80"
                      >
                        <X size={10} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {commentError && <p className="mb-1 text-xs text-red-600">{commentError}</p>}

              <div className="flex items-center gap-1.5">
                <input
                  value={commentDraft}
                  onChange={(e) => setCommentDraft(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && submitComment()}
                  placeholder="Add a comment, or attach an image/GIF..."
                  className="flex-1 rounded-full border border-ink/10 px-3 py-1.5 text-sm outline-none focus:border-brand-500"
                />
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={ACCEPTED_TYPES}
                  multiple
                  hidden
                  onChange={handleCommentFilesSelected}
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadingComment}
                  title="Attach a JPG, PNG, or GIF"
                  className="rounded-full p-1.5 text-ink/40 hover:bg-ink/5 hover:text-ink/70 disabled:opacity-50"
                >
                  <ImageIcon size={16} />
                </button>
                {uploadingComment && <span className="text-xs text-ink/40">Uploading...</span>}
                {canSubmitComment && (
                  <button
                    onClick={submitComment}
                    disabled={busy}
                    className="text-xs font-semibold text-brand-500 disabled:opacity-50"
                  >
                    Post
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
