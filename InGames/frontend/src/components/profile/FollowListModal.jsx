import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Avatar from "../common/Avatar";
import Button from "../common/Button";
import Modal from "../common/Modal";
import { profileApi } from "../../api/profile";

export default function FollowListModal({ profileId, initialTab, onClose, showBonds }) {
  const [tab, setTab] = useState(initialTab || "followers");
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setTab(initialTab || "followers");
    setPage(1);
  }, [initialTab, profileId]);

  useEffect(() => {
    if (!profileId) return;
    setLoading(true);
    const fetcher = tab === "followers" ? profileApi.getFollowers : profileApi.getFollowing;
    const request =
      tab === "bonds"
        ? profileApi.getBonds().then((res) => ({ data: res.data, pagination: { totalPages: 1 } }))
        : fetcher(profileId, { page, pageSize: 20 });
    request
      .then(setData)
      .finally(() => setLoading(false));
  }, [profileId, tab, page]);

  return (
    <Modal isOpen={Boolean(profileId)} onClose={onClose} title="Connections" size="sm">
      <div className="flex border-b border-ink/10">
        <button
          onClick={() => {
            setTab("followers");
            setPage(1);
          }}
          className={`flex-1 border-b-2 py-2 text-sm font-medium ${
            tab === "followers" ? "border-brand-500 text-brand-600" : "border-transparent text-ink/50"
          }`}
        >
          Followers
        </button>
        <button
          onClick={() => {
            setTab("following");
            setPage(1);
          }}
          className={`flex-1 border-b-2 py-2 text-sm font-medium ${
            tab === "following" ? "border-brand-500 text-brand-600" : "border-transparent text-ink/50"
          }`}
        >
          Following
        </button>
        {showBonds && (
          <button
            onClick={() => {
              setTab("bonds");
              setPage(1);
            }}
            className={`flex-1 border-b-2 py-2 text-sm font-medium ${
              tab === "bonds" ? "border-brand-500 text-brand-600" : "border-transparent text-ink/50"
            }`}
          >
            Bonds
          </button>
        )}
      </div>

      <div className="mt-3 max-h-96 overflow-y-auto">
        {loading && <p className="p-3 text-center text-sm text-ink/40">Loading...</p>}
        {!loading && data?.data.length === 0 && (
          <p className="p-3 text-center text-sm text-ink/40">
            {tab === "followers" ? "No followers yet." : tab === "bonds" ? "No bonds yet." : "Not following anyone yet."}
          </p>
        )}
        {data?.data.map((person) => (
          <Link
            key={person._id}
            to={`/profile/${person._id}`}
            onClick={onClose}
            className="flex items-center gap-3 px-2 py-2 hover:bg-ink/[0.03]"
          >
            <Avatar userId={person._id} src={person.photoUrl} name={person.name} size="sm" />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{person.name}</p>
              <p className="truncate text-xs text-ink/50">{person.headline}</p>
            </div>
          </Link>
        ))}
      </div>

      {data && data.pagination.totalPages > 1 && (
        <div className="mt-2 flex justify-center gap-2 border-t border-ink/10 pt-2">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Previous
          </Button>
          <span className="flex items-center px-2 text-xs text-ink/50">
            {data.pagination.page} / {data.pagination.totalPages}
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
    </Modal>
  );
}
