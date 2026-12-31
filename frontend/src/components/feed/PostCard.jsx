import PostMedia from "./PostMedia";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  MessageCircle,
  MoreHorizontal,
  Share2,
  ThumbsUp,
  Trash2,
  Pencil,
  Pin,
} from "lucide-react";
import clsx from "clsx";
import Avatar from "../common/Avatar";
import Button from "../common/Button";
import Card from "../common/Card";
import Textarea from "../common/Textarea";
import CommentComposer from "./CommentComposer";
import CommentItem from "./CommentItem";
import { useOwnProfile } from "../../context/OwnProfileContext";
import { postsApi } from "../../api/posts";
import { timeAgo } from "../../utils/timeAgo";

export default function PostCard({ post, onChange, onDelete, onPinned }) {
  const { profile: me } = useOwnProfile();

  const [showComments, setShowComments] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editDraft, setEditDraft] = useState(post.content);
  const [busy, setBusy] = useState(false);

  const isOwnPost = me?._id === post.author?._id;

  // Top-level comments, with replies grouped under their parent. A reply
  // whose parent is gone (e.g. its author deleted their account) is shown
  // as a normal comment instead of vanishing.
  const { roots, repliesByParent } = useMemo(() => {
    const ids = new Set(post.comments.map((c) => c._id));
    const rootList = [];
    const byParent = {};
    for (const c of post.comments) {
      if (c.parent && ids.has(c.parent)) (byParent[c.parent] ||= []).push(c);
      else rootList.push(c);
    }
    return { roots: rootList, repliesByParent: byParent };
  }, [post.comments]);

  async function toggleLike() {
    const result = await postsApi.toggleLike(post._id);
    onChange({ ...post, likedByMe: result.liked, likeCount: result.likeCount });
  }

  function handleCommentAdded(comment) {
    onChange({ ...post, comments: [...post.comments, comment], commentCount: post.commentCount + 1 });
  }

  function handleCommentUpdated(commentId, patch) {
    onChange({
      ...post,
      comments: post.comments.map((c) => (c._id === commentId ? { ...c, ...patch } : c)),
    });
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
    <Card clip={false} className="p-4">
      {post.pinned && (
        <p className="mb-2 flex items-center gap-1 text-xs font-semibold text-brand-500">
          <Pin size={12} /> Pinned
        </p>
      )}
      <div className="flex items-start justify-between">
        <div className="flex gap-3">
          <Link to={`/profile/${post.author?._id}`}>
            <Avatar userId={post.author?._id} src={post.author?.photoUrl} name={post.author?.name || "User"} />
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
              <div className="absolute right-0 z-10 mt-1 w-36 border border-ink/10 bg-paper py-1 shadow-lg">
                <button
                  onClick={() => {
                    setIsEditing(true);
                    setMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-ink/5"
                >
                  <Pencil size={14} /> Edit post
                </button>
                {onPinned && (
                  <button
                    onClick={async () => {
                      setMenuOpen(false);
                      await postsApi.togglePin(post._id);
                      onPinned();
                    }}
                    className="flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-ink/5"
                  >
                    <Pin size={14} /> {post.pinned ? "Unpin post" : "Pin post"}
                  </button>
                )}
                <button
                  onClick={handleDelete}
                  className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-400 hover:bg-red-500/10"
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

      {post.images.length > 0 && <PostMedia urls={post.images} />}

      <div className="mt-3 flex items-center justify-between text-xs text-ink/50">
        <span>{post.likeCount} likes</span>
        <span>{post.commentCount} comments</span>
      </div>

      <div className="mt-2 flex border-t border-ink/10 pt-1 text-sm font-medium text-ink/60">
        <button
          onClick={toggleLike}
          className={clsx(
            "flex flex-1 items-center justify-center gap-2 py-2 hover:bg-ink/5",
            post.likedByMe && "text-brand-500"
          )}
        >
          <ThumbsUp size={18} fill={post.likedByMe ? "currentColor" : "none"} /> Like
        </button>
        <button
          onClick={() => setShowComments((v) => !v)}
          className="flex flex-1 items-center justify-center gap-2 py-2 hover:bg-ink/5"
        >
          <MessageCircle size={18} /> Comment
        </button>
        <button className="flex flex-1 items-center justify-center gap-2 py-2 hover:bg-ink/5">
          <Share2 size={18} /> Share
        </button>
      </div>

      {showComments && (
        <div className="mt-3 flex flex-col gap-3 border-t border-ink/10 pt-3">
          {roots.map((comment) => (
            <CommentItem
              key={comment._id}
              postId={post._id}
              comment={comment}
              replies={repliesByParent[comment._id] || []}
              onCommentUpdated={handleCommentUpdated}
              onCommentAdded={handleCommentAdded}
            />
          ))}

          <CommentComposer
            postId={post._id}
            placeholder="Add a comment — type @ to tag someone"
            onSubmitted={handleCommentAdded}
          />
        </div>
      )}
    </Card>
  );
}
