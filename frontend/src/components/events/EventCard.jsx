import { Link } from "react-router-dom";
import { CalendarClock, Languages, Radio, Users } from "lucide-react";
import Avatar from "../common/Avatar";
import Badge from "../common/Badge";
import Button from "../common/Button";
import Card from "../common/Card";
import Countdown from "./Countdown";
import { eventAction, formatDateTime } from "./eventMeta";
import { useNow } from "../../hooks/useNow";

export function EventTimeBadge({ event, now }) {
  const action = eventAction(event, now);
  if (action.phase === "ended") return <Badge>Ended</Badge>;
  if (event.kind === "live") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-fold-orange/40 bg-fold-orange/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-fold-orange">
        <Radio size={12} className="animate-pulse" /> LIVE · ends in <Countdown to={event.endsAt} />
      </span>
    );
  }
  return (
    <Badge tone="brand">
      <CalendarClock size={12} className="mr-1" />
      {action.phase === "in_progress" ? "Started · " : ""}
      {formatDateTime(event.startsAt)}
    </Badge>
  );
}

export function EventActionStatus({ event, action, onApply, size = "sm", showManage = true }) {
  switch (action.kind) {
    case "host":
      return (
        <div className="flex items-center gap-2">
          {event.pendingCount > 0 && <Badge tone="brand">{event.pendingCount} waiting</Badge>}
          {showManage && (
            <Link to={`/events/${event._id}`}>
              <Button size={size} variant="outline">Manage</Button>
            </Link>
          )}
        </div>
      );
    case "apply":
      return (
        <Button size={size} onClick={() => onApply(event)}>
          Apply
        </Button>
      );
    case "pending":
      return <Badge>Request sent</Badge>;
    case "approved":
      return <Badge tone="success">✓ You're in</Badge>;
    case "declined":
      return <Badge>Not accepted</Badge>;
    case "full":
      return <Badge>Full</Badge>;
    case "started":
      return <Badge>Already started</Badge>;
    default:
      return <Badge>Ended</Badge>;
  }
}

export default function EventCard({ event, onApply }) {
  const now = useNow(1000);
  const action = eventAction(event, now);

  return (
    <Card hover accent="violet" className="event-card flex flex-col px-4 pb-6 pt-4">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <EventTimeBadge event={event} now={now} />
        {event.isHost && <Badge>Your event</Badge>}
      </div>

      <Link to={`/events/${event._id}`} className="mt-2 block">
        <h2 className="text-lg font-semibold leading-snug hover:underline">{event.title || event.game}</h2>
        <p className="text-sm text-ink/60">
          {event.game} · Looking for: <span className="font-medium text-ink/80">{event.level}</span>
        </p>
      </Link>

      {event.description && <p className="mt-2 line-clamp-2 text-sm text-ink/70">{event.description}</p>}

      <div className="mb-3 mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-ink/60">
        <span className="flex items-center gap-1">
          <Users size={14} /> {event.approvedCount}/{event.playersNeeded} players
        </span>
        <span className="flex items-center gap-1">
          <Languages size={14} /> {event.languages.join(", ")}
        </span>
      </div>

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-ink/10 px-9 pt-3">
        <Link to={`/profile/${event.host?._id}`} className="flex min-w-0 items-center gap-2">
          <Avatar userId={event.host?._id} src={event.host?.photoUrl} name={event.host?.name || "Host"} size="sm" />
          <span className="min-w-0">
            <span className="block truncate text-sm font-medium hover:underline">{event.host?.name}</span>
            <span className="block text-xs text-ink/40">Host</span>
          </span>
        </Link>
        <EventActionStatus event={event} action={action} onApply={onApply} />
      </div>
    </Card>
  );
}
