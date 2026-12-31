import { useCallback, useEffect, useState } from "react";
import Button from "../common/Button";
import PostCard from "../feed/PostCard";
import { postsApi } from "../../api/posts";

const PAGE_SIZE = 5;

// The posts this person has written, pinned first, then newest, shown on their profile.
export default function ProfilePostsSection({ profileId, isOwnProfile }) {
  const [posts, setPosts] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(
    async (nextPage, replace) => {
      setError("");
      try {
        const res = await postsApi.listByAuthor(profileId, nextPage, PAGE_SIZE);
        setPosts((prev) => (replace || !prev ? res.data : [...prev, ...res.data]));
        setPage(res.pagination.page);
        setTotalPages(res.pagination.totalPages);
      } catch (err) {
        setError(err.message);
        setPosts((prev) => prev || []);
      }
    },
    [profileId]
  );

  useEffect(() => {
    setPosts(null);
    load(1, true);
  }, [load]);

  async function loadMore() {
    setLoadingMore(true);
    await load(page + 1, false);
    setLoadingMore(false);
  }

  return (
    <section>
      <h2 className="font-semibold">Posts</h2>

      <div className="mt-4 flex flex-col gap-3">
        {posts === null && <p className="text-sm text-ink/40">Loading posts...</p>}
        {error && <p className="text-sm text-red-400">{error}</p>}
        {posts?.length === 0 && !error && (
          <p className="text-sm text-ink/40">{isOwnProfile ? "You haven't posted anything yet." : "No posts yet."}</p>
        )}
        {posts?.map((post) => (
          <PostCard
            key={post._id}
            post={post}
            onPinned={isOwnProfile ? () => load(1, true) : undefined}
            onChange={(updated) => setPosts((prev) => prev.map((p) => (p._id === updated._id ? updated : p)))}
            onDelete={(id) => setPosts((prev) => prev.filter((p) => p._id !== id))}
          />
        ))}
      </div>

      {page < totalPages && (
        <div className="mt-4 flex justify-center">
          <Button variant="outline" size="sm" onClick={loadMore} disabled={loadingMore}>
            {loadingMore ? "Loading..." : "Show more posts"}
          </Button>
        </div>
      )}
    </section>
  );
}
