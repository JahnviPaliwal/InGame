import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Avatar from "../common/Avatar";
import Badge from "../common/Badge";
import Button from "../common/Button";
import Card from "../common/Card";
import { eventsApi } from "../../api/events";
import { timeAgo } from "../../utils/timeAgo";

const STATUS_BADGE = {
  pending: { tone: "brand", label: "Waiting" },
  approved: { tone: "success", label: "Approved" },
  declined: { tone: "neutral", label: "Declined" },
};

export default function RequestsPanel({ event, onChanged }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(() => {
    eventsApi
      .requests(event._id)
      .then(setData)
      .catch((err) => setError(err.message));
  }, [event._id]);

  useEffect(() => {
    load();
    const id = setInterval(load, 20000); // pick up new applicants without a refresh
    return () => clearInterval(id);
  }, [load]);

  async function decide(request, decision) {
    setBusyId(request._id);
    setError("");
    try {
      await (decision === "approve" ? eventsApi.approve(event._id, request._id) : eventsApi.decline(event._id, request._id));
      load();
      onChanged?.();
    } catch (err) {
      setError(err.message);
      load();
    } finally {
      setBusyId(null);
    }
  }

  if (!data) {
    return <Card className="p-6 text-sm text-ink/40">{error || "Loading requests..."}</Card>;
  }

  const { counts, spotsLeft, playersNeeded } = data;

  return (
    <Card className="p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold">Join requests</h2>
        <p className="text-sm text-ink/60">
          {counts.pending} waiting · {counts.approved}/{playersNeeded} spots filled
          {spotsLeft === 0 && " (full)"}
        </p>
      </div>

      <p className="mt-2 bg-ink/[0.04] p-2.5 text-xs text-ink/60">
        Approving only gives someone a spot in this game. Messaging and following are separate.
      </p>

      {error && <p className="mt-2 text-sm text-red-400">{error}</p>}

      {data.data.length === 0 && <p className="mt-4 text-sm text-ink/40">Nobody has applied yet.</p>}

      <ul className="mt-4 flex flex-col divide-y divide-ink/10">
        {data.data.map((r) => {
          const badge = STATUS_BADGE[r.status];
          const topGames = (r.user.games || []).slice(0, 3);
          return (
            <li key={r._id} className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0">
              <div className="flex items-start justify-between gap-3">
                <Link to={`/profile/${r.user._id}`} className="flex min-w-0 items-center gap-2.5">
                  <Avatar userId={r.user._id} src={r.user.photoUrl} name={r.user.name} />
                  <span className="min-w-0">
                    <span className="block truncate font-medium hover:underline">{r.user.name}</span>
                    <span className="block truncate text-xs text-ink/50">
                      {r.user.headline || "Gamer"} · applied {timeAgo(r.createdAt)} ago
                    </span>
                  </span>
                </Link>
                <Badge tone={badge.tone}>{badge.label}</Badge>
              </div>

              {topGames.length > 0 && (
                <p className="text-xs text-ink/50">
                  Plays: {topGames.map((g) => `${g.game} (${g.level})`).join(", ")}
                </p>
              )}
              {r.message && (
                <p className="whitespace-pre-wrap bg-ink/[0.04] px-3 py-2 text-sm text-ink/80">“{r.message}”</p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2">
                {r.status === "pending" ? (
                  <div className="flex gap-2">
                    <Button size="sm" disabled={busyId === r._id || spotsLeft === 0} onClick={() => decide(r, "approve")}>
                      Approve for game
                    </Button>
                    <Button size="sm" variant="outline" disabled={busyId === r._id} onClick={() => decide(r, "decline")}>
                      Decline
                    </Button>
                  </div>
                ) : (
                  <span />
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
