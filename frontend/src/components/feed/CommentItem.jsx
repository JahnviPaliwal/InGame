import { Link } from "react-router-dom";
import Avatar from "../common/Avatar";

export default function CommentItem({ comment }) {
  return (
    <div className="flex gap-2">
      <Link to={`/profile/${comment.author?._id}`}>
        <Avatar src={comment.author?.photoUrl} name={comment.author?.name || "User"} size="sm" />
      </Link>
      <div className="flex-1 rounded-xl bg-ink/[0.03] px-3 py-2">
        <Link to={`/profile/${comment.author?._id}`} className="text-sm font-semibold hover:underline">
          {comment.author?.name}
        </Link>
        {comment.content && <p className="text-sm text-ink/80">{comment.content}</p>}
        {comment.images?.length > 0 && (
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {comment.images.map((url, i) => (
              <a key={i} href={url} target="_blank" rel="noreferrer">
                <img
                  src={url}
                  alt=""
                  className="h-16 w-16 shrink-0 rounded-md object-cover"
                />
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
