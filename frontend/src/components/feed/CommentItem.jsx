import { useState } from "react";
import { Link } from "react-router-dom";
import clsx from "clsx";
import Avatar from "../common/Avatar";
import AudioPlayer from "./AudioPlayer";
import CommentComposer from "./CommentComposer";
import { CommentImages } from "./CommentMedia";
import StickerImage from "../stickers/StickerImage";
import { useOwnProfile } from "../../context/OwnProfileContext";
import { postsApi } from "../../api/posts";
import { timeAgo } from "../../utils/timeAgo";

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Renders the comment text, turning each "@Name" that belongs to a tagged
// user into a link to their profile.
function CommentText({ content, mentions }) {
  if (!content) return null;
  const tagged = (mentions || []).filter((m) => m?.name);
  const base = "whitespace-pre-wrap break-words text-sm text-ink/80";
  if (tagged.length === 0) return <p className={base}>{content}</p>;

  const pattern = tagged
    .map((m) => `@${m.name}`)
    .sort((a, b) => b.length - a.length)
    .map(escapeRegExp)
    .join("|");
  const parts = content.split(new RegExp(`(${pattern})`, "g"));

  return (
    <p className={base}>
      {parts.map((part, i) => {
        const user = tagged.find((m) => `@${m.name}` === part);
        return user ? (
          <Link key={i} to={`/profile/${user._id}`} className="font-medium text-brand-500 hover:underline">
            {part}
          </Link>
        ) : (
          <span key={i}>{part}</span>
        );
      })}
    </p>
  );
}

/**
 * One comment. Top-level comments receive their `replies` and render them
 * indented underneath; replies render with `isReply` and no replies of their
 * own (replying to a reply adds to the same thread and tags the person).
 */
export default function CommentItem({
  postId,
  comment,
  replies = [],
  isReply = false,
  onCommentUpdated, // (commentId, patch)
  onCommentAdded, // (newComment)
}) {
  const { profile: me } = useOwnProfile();
  const [replying, setReplying] = useState(false);
  const [showReplies, setShowReplies] = useState(replies.length <= 2);
  const [likeBusy, setLikeBusy] = useState(false);

  const author = comment.author;
  const isOwn = me?._id && author?._id === me._id;
  const parentId = isReply ? comment.parent : comment._id;

  async function toggleLike() {
    if (likeBusy) return;
    setLikeBusy(true);
    try {
      const result = await postsApi.toggleCommentLike(postId, comment._id);
      onCommentUpdated(comment._id, { likedByMe: result.liked, likeCount: result.likeCount });
    } finally {
      setLikeBusy(false);
    }
  }

  function handleReplySubmitted(newComment) {
    setReplying(false);
    setShowReplies(true);
    onCommentAdded(newComment);
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-2">
        <Link to={`/profile/${author?._id}`} className="shrink-0">
          <Avatar userId={author?._id} src={author?.photoUrl} name={author?.name || "User"} size="sm" />
        </Link>
        <div className="min-w-0 flex-1">
          <div className="bg-ink/[0.03] px-3 py-2">
            <Link to={`/profile/${author?._id}`} className="text-sm font-semibold hover:underline">
              {author?.name}
            </Link>
            <CommentText content={comment.content} mentions={comment.mentions} />
            <CommentImages urls={comment.images} />
            {comment.sticker?.sheet && (
              <div className="mt-1.5">
                <StickerImage sticker={comment.sticker} size={112} />
              </div>
            )}
            {comment.audio?.length > 0 && (
              <div className="mt-1.5 flex flex-col gap-1.5">
                {comment.audio.map((url, i) => (
                  <AudioPlayer key={url + i} src={url} />
                ))}
              </div>
            )}
          </div>

          <div className="mt-0.5 flex items-center gap-3 px-2 text-xs text-ink/50">
            <span>{timeAgo(comment.createdAt)}</span>
            <button
              onClick={toggleLike}
              disabled={likeBusy}
              className={clsx("font-semibold hover:underline disabled:opacity-60", comment.likedByMe && "text-brand-500")}
            >
              {comment.likedByMe ? "Liked" : "Like"}
            </button>
            {comment.likeCount > 0 && (
              <span className={clsx(comment.likedByMe && "text-brand-500")}>
                👍 {comment.likeCount}
              </span>
            )}
            <button onClick={() => setReplying((v) => !v)} className="font-semibold hover:underline">
              Reply
            </button>
          </div>
        </div>
      </div>

      {(replies.length > 0 || replying) && (
        <div className={clsx("flex flex-col gap-2", !isReply && "ml-10")}>
          {replies.length > 0 && !showReplies && (
            <button onClick={() => setShowReplies(true)} className="self-start px-2 text-xs font-semibold text-ink/60 hover:underline">
              View {replies.length} {replies.length === 1 ? "reply" : "replies"}
            </button>
          )}

          {showReplies &&
            replies.map((reply) => (
              <CommentItem
                key={reply._id}
                postId={postId}
                comment={reply}
                isReply
                onCommentUpdated={onCommentUpdated}
                onCommentAdded={onCommentAdded}
              />
            ))}

          {replying && (
            <CommentComposer
              postId={postId}
              parentId={parentId}
              initialMention={!isOwn && author ? { _id: author._id, name: author.name } : null}
              autoFocus
              compact
              placeholder={`Reply to ${author?.name || "this comment"}...`}
              onSubmitted={handleReplySubmitted}
              onCancel={() => setReplying(false)}
            />
          )}
        </div>
      )}
    </div>
  );
}
