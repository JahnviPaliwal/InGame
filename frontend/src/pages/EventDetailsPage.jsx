import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Languages, Lock, Users } from "lucide-react";
import Avatar from "../components/common/Avatar";
import Badge from "../components/common/Badge";
import Button from "../components/common/Button";
import Card from "../components/common/Card";
import { EventActionStatus, EventTimeBadge } from "../components/events/EventCard";
import JoinRequestModal from "../components/events/JoinRequestModal";
import RequestsPanel from "../components/events/RequestsPanel";
import { eventAction } from "../components/events/eventMeta";
import { eventsApi } from "../api/events";
import { useNow } from "../hooks/useNow";

export default function EventDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const now = useNow(1000);
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    return eventsApi
      .getById(id)
      .then(setEvent)
      .catch(() => setEvent(null))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    setLoading(true);
    load();
  }, [load]);

  if (loading) return <p className="text-center text-sm text-ink/40">Loading event...</p>;
  if (!event) {
    return (
      <div className="text-center text-sm text-ink/50">
        Event not found.{" "}
        <Link to="/events" className="text-brand-500 hover:underline">
          Back to events
        </Link>
      </div>
    );
  }

  const action = eventAction(event, now);
  const myStatus = event.myRequest?.status;

  async function cancelEvent() {
    if (!window.confirm("Cancel this event? Everyone who asked to join will be told.")) return;
    setBusy(true);
    try {
      await eventsApi.remove(event._id);
      navigate("/events");
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  async function withdraw() {
    const leaving = myStatus === "approved";
    if (!window.confirm(leaving ? "Leave this game? The host will be told." : "Withdraw your request?")) return;
    setBusy(true);
    setError("");
    try {
      await eventsApi.withdraw(event._id);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-4">
      <Card accent="cyan" className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <EventTimeBadge event={event} now={now} />
          {event.isHost && <Badge>Your event</Badge>}
        </div>

        <h1 className="mt-2 text-2xl font-semibold">{event.title || event.game}</h1>
        <p className="text-ink/60">
          {event.game} · Looking for: <span className="font-medium text-ink/80">{event.level}</span>
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-ink/70">
          <span className="flex items-center gap-1.5">
            <Users size={16} /> {event.approvedCount}/{event.playersNeeded} players
            {event.spotsLeft > 0 ? ` · ${event.spotsLeft} spot${event.spotsLeft === 1 ? "" : "s"} left` : " · full"}
          </span>
          <span className="flex items-center gap-1.5">
            <Languages size={16} /> {event.languages.join(", ")}
          </span>
        </div>

        <Link to={`/profile/${event.host?._id}`} className="mt-4 flex items-center gap-3 border-t border-ink/10 pt-4">
          <Avatar userId={event.host?._id} src={event.host?.photoUrl} name={event.host?.name || "Host"} />
          <span>
            <span className="block font-medium hover:underline">{event.host?.name}</span>
            <span className="block text-xs text-ink/50">{event.host?.headline || "Host"}</span>
          </span>
        </Link>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <EventActionStatus event={event} action={action} onApply={() => setApplying(true)} size="md" showManage={false} />
          {(myStatus === "pending" || myStatus === "approved") && action.phase !== "ended" && (
            <Button variant="ghost" size="sm" disabled={busy} onClick={withdraw}>
              {myStatus === "approved" ? "Leave game" : "Withdraw request"}
            </Button>
          )}
          {event.isHost && (
            <Button variant="danger" size="sm" disabled={busy} onClick={cancelEvent}>
              {action.phase === "ended" ? "Delete event" : "Cancel event"}
            </Button>
          )}
        </div>
        {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
      </Card>

      {event.description && (
        <Card className="p-6">
          <h2 className="mb-2 font-semibold">Details</h2>
          <p className="whitespace-pre-wrap text-sm text-ink/80">{event.description}</p>
        </Card>
      )}

      {event.roomInfo && (
        <Card className="p-6">
          <h2 className="mb-2 flex items-center gap-2 font-semibold">
            <Lock size={16} /> Lobby / invite
          </h2>
          <p className="select-all whitespace-pre-wrap break-all bg-ink/[0.05] px-3 py-2 font-mono text-sm">{event.roomInfo}</p>
          <p className="mt-2 text-xs text-ink/50">
            {event.isHost ? "Only you and players you approve can see this." : "Shared with you because the host approved your request."}
          </p>
        </Card>
      )}

      {myStatus === "approved" && (
        <Card className="p-4 text-sm text-ink/70">
          You're in! This only covers the game itself — if you'd like to chat with or follow{" "}
          {event.host?.name}, do it from their{" "}
          <Link to={`/profile/${event.host?._id}`} className="font-medium text-brand-500 hover:underline">
            profile
          </Link>
          ; each needs their agreement too.
        </Card>
      )}
      {myStatus === "declined" && (
        <Card className="p-4 text-sm text-ink/70">The host couldn't fit you into this one. Plenty of other games on the events page!</Card>
      )}

      {event.isHost && <RequestsPanel event={event} onChanged={load} />}

      <JoinRequestModal
        event={applying ? event : null}
        onClose={() => setApplying(false)}
        onSent={() => load()}
      />
    </div>
  );
}
