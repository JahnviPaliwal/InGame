import { useEffect, useState } from "react";
import Button from "../components/common/Button";
import CreatePost from "../components/feed/CreatePost";
import PostCard from "../components/feed/PostCard";
import { postsApi } from "../api/posts";

export default function FeedPage() {
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    postsApi
      .list(page, 10)
      .then(setData)
      .finally(() => setLoading(false));
  }, [page]);

  function handlePostCreated(post) {
    setData((prev) => ({ ...prev, data: [post, ...prev.data] }));
  }

  function handlePostChanged(updated) {
    setData((prev) => ({ ...prev, data: prev.data.map((p) => (p._id === updated._id ? updated : p)) }));
  }

  function handlePostDeleted(id) {
    setData((prev) => ({ ...prev, data: prev.data.filter((p) => p._id !== id) }));
  }

  return (
    <div className="mx-auto max-w-2xl">
      <section className="flex flex-col gap-4">
        <CreatePost onCreated={handlePostCreated} />

        {loading && <p className="text-center text-sm text-ink/40">Loading feed...</p>}

        {data?.data.map((post) => (
          <PostCard key={post._id} post={post} onChange={handlePostChanged} onDelete={handlePostDeleted} />
        ))}

        {data && data.pagination.totalPages > 1 && (
          <div className="flex justify-center gap-2 py-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
              Previous
            </Button>
            <span className="flex items-center px-2 text-sm text-ink/50">
              Page {data.pagination.page} of {data.pagination.totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= data.pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        )}
      </section>

    </div>
  );
}
