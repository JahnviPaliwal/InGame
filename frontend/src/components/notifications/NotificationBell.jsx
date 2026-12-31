import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import clsx from "clsx";
import { Bell } from "lucide-react";
import Avatar from "../common/Avatar";
import Button from "../common/Button";
import { notificationsApi } from "../../api/notifications";
import { eventsApi } from "../../api/events";
import { followApi } from "../../api/follow";
import { timeAgo } from "../../utils/timeAgo";

function describe(n) {
  const who = n.actor?.name || "Someone";
  const title = n.eventTitle ? `“${n.eventTitle}”` : "your event";
  switch (n.type) {
    case "join_request":
      return n.pendingCount > 0
        ? `${n.pendingCount} ${n.pendingCount === 1 ? "person has" : "people have"} applied to join ${title}`
        : `All requests for ${title} have been handled`;
    case "request_approved":
      return `${who} approved your request to join ${title}`;
    case "request_declined":
      return `Your request to join ${title} wasn't accepted`;
    case "player_left":
      return `${who} left ${title}`;
    case "event_cancelled":
      return `${title} was cancelled by the host`;
    case "event_invite":
      return `${who} invited you to ${title}`;
    case "follow_request":
      return `${who} wants to follow you`;
    case "follow_accepted":
      return `${who} accepted your follow request`;
    default:
      return "New notification";
  }
}

export default function NotificationBell() {
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");
  const wrapperRef = useRef(null);

  const refreshCount = useCallback(() => {
    if (document.visibilityState === "hidden") return;
    notificationsApi.unreadCount().then(setUnread).catch(() => {});
  }, []);

  useEffect(() => {
    refreshCount();
    const id = setInterval(refreshCount, 20000);
    return () => clearInterval(id);
  }, [refreshCount]);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => wrapperRef.current && !wrapperRef.current.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  async function toggleOpen() {
    const next = !open;
    setOpen(next);
    if (!next) return;
    setError("");
    try {
      const res = await notificationsApi.list();
      setItems(res.data);
      setUnread(0);
      if (res.unreadCount > 0) notificationsApi.markAllRead().catch(() => {}); // items keep their "new" dot until closed
    } catch (err) {
      setError(err.message);
    }
  }

  async function joinInvite(n) {
    try {
      await eventsApi.apply(n.eventId);
      setItems((prev) => prev.map((x) => (x._id === n._id ? { ...x, joined: true } : x)));
    } catch (err) {
      setError(err.message);
    }
  }

  async function respondToFollow(n, accept) {
    try {
      if (accept) await followApi.accept(n.followRequest._id);
      else await followApi.decline(n.followRequest._id);
      setItems((prev) =>
        accept
          ? prev.map((x) => (x._id === n._id ? { ...x, followRequest: null, outcome: "accepted" } : x))
          : prev.filter((x) => x._id !== n._id)
      );
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div ref={wrapperRef} className="relative">
      <button onClick={toggleOpen} className="relative text-ink/50 hover:text-ink" title="Notifications">
        <Bell size={20} strokeWidth={1.75} />
        {unread > 0 && (
          <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 max-h-[70vh] w-80 max-w-[90vw] overflow-y-auto border border-ink/10 bg-paper shadow-xl">
          <div className="border-b border-ink/10 px-4 py-2.5 text-sm font-semibold">Notifications</div>
          {error && <p className="px-4 py-2 text-xs text-red-400">{error}</p>}
          {items === null && !error && <p className="px-4 py-6 text-center text-sm text-ink/40">Loading…</p>}
          {items?.length === 0 && <p className="px-4 py-6 text-center text-sm text-ink/40">Nothing yet.</p>}

          <ul>
            {items?.map((n) => (
              <li key={n._id} className={clsx("flex gap-2.5 border-b border-ink/5 px-4 py-3 last:border-b-0", !n.read && "bg-brand-50/60")}>
                <Avatar userId={n.actor?._id} src={n.actor?.photoUrl} name={n.actor?.name || "?"} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm">{describe(n)}</p>
                  <p className="text-xs text-ink/40">{timeAgo(n.createdAt)} ago</p>

                  {n.eventId && n.type !== "event_cancelled" && (
                    <Link
                      to={`/events/${n.eventId}`}
                      onClick={() => setOpen(false)}
                      className="mt-1 inline-block text-xs font-semibold text-brand-500 hover:underline"
                    >
                      {n.type === "join_request" ? "Review requests" : "View event"}
                    </Link>
                  )}

                  {n.type === "event_invite" && n.eventId && (
                    <div className="mt-1.5">
                      {n.joined ? (
                        <p className="text-xs font-medium text-fold-jade">You're in</p>
                      ) : (
                        <Button size="sm" onClick={() => joinInvite(n)}>
                          Join
                        </Button>
                      )}
                    </div>
                  )}
                  {n.type === "follow_request" && n.followRequest?.canRespond && (
                    <div className="mt-1.5 flex gap-2">
                      <Button size="sm" onClick={() => respondToFollow(n, true)}>
                        Accept
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => respondToFollow(n, false)}>
                        Decline
                      </Button>
                    </div>
                  )}
                  {n.type === "follow_request" && n.outcome === "accepted" && (
                    <p className="mt-1 text-xs font-medium text-fold-jade">They now follow you</p>
                  )}
                </div>
                {!n.read && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand-500" />}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
