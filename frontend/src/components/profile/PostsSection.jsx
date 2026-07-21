import { useEffect, useState } from "react";
import { FileText } from "lucide-react";
import Card from "../common/Card";
import PostCard from "../feed/PostCard";
import { postsApi } from "../../api/posts";

export default function PostsSection({ authorId, title = "Posts" }) {
  const [posts, setPosts] = useState(null);

  useEffect(() => {
    if (!authorId) return;
    setPosts(null);
    postsApi.listByAuthor(authorId, 1, 50).then((data) => setPosts(data.data));
  }, [authorId]);

  function handleChange(updated) {
    setPosts((prev) => prev.map((p) => (p._id === updated._id ? updated : p)));
  }

  function handleDelete(id) {
    setPosts((prev) => prev.filter((p) => p._id !== id));
  }

  return (
    <Card className="p-6">
      <h2 className="flex items-center gap-2 font-semibold">
        <FileText size={18} /> {title}
      </h2>
      <div className="mt-4 flex flex-col gap-3">
        {posts === null && <p className="text-sm text-ink/40">Loading...</p>}
        {posts?.length === 0 && <p className="text-sm text-ink/40">No posts yet.</p>}
        {posts?.map((post) => (
          <PostCard key={post._id} post={post} onChange={handleChange} onDelete={handleDelete} />
        ))}
      </div>
    </Card>
  );
}
