import { Link } from "react-router-dom";
import { Calendar, Clock, Gamepad2, MapPin, Trophy, Users, Zap } from "lucide-react";
import Badge from "../common/Badge";
import Button from "../common/Button";
import Card from "../common/Card";

const DAY_LABELS = { today: "Today", tomorrow: "Tomorrow", "day-after": "Day after tomorrow" };

function timeAgo(dateString) {
  const days = Math.floor((Date.now() - new Date(dateString).getTime()) / 86400000);
  if (days <= 0) return "Today";
  if (days === 1) return "1 day ago";
  return `${days} days ago`;
}

function formatTiming(job) {
  if (job.timingType === "immediate") return "Right now";
  return `${DAY_LABELS[job.scheduledDay] || job.scheduledDay} · ${job.scheduledTime}`;
}

export default function JobCard({ job, onEasyApply, onMessageRequest }) {
  const isQuickCall = job.category === "quick-call";

  return (
    <Card className="p-4">
      <div className="flex gap-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-md bg-ink/5">
          {job.gameIcon ? (
            <img src={job.gameIcon} alt={job.game} className="h-full w-full object-cover" />
          ) : (
            <Gamepad2 className="text-ink/30" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <Link to={`/jobs/${job._id}`} className="font-semibold text-brand-600 hover:underline">
              {job.game}
            </Link>
            <Badge tone={isQuickCall ? "success" : "brand"}>
              {isQuickCall ? (
                <>
                  <Zap size={11} className="mr-1 inline" /> Call Freely
                </>
              ) : (
                <>
                  <Trophy size={11} className="mr-1 inline" /> {job.eventType}
                </>
              )}
            </Badge>
          </div>

          <p className="text-sm text-ink/70">
            Posted by <Link to={`/profile/${job.postedBy?._id}`} className="hover:underline">{job.postedBy?.name}</Link>
          </p>

          {isQuickCall ? (
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {job.playersNeeded && (
                <Badge>
                  <Users size={11} className="mr-1 inline" /> {job.playersNeeded} players needed
                </Badge>
              )}
              <Badge tone={job.timingType === "immediate" ? "success" : "neutral"}>
                <Clock size={11} className="mr-1 inline" /> {formatTiming(job)}
              </Badge>
            </div>
          ) : (
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Badge>{job.venueType}</Badge>
              {job.venueLocation && (
                <span className="flex items-center gap-1 text-xs text-ink/50">
                  <MapPin size={12} /> {job.venueLocation}
                </span>
              )}
              {job.eventDate && (
                <span className="flex items-center gap-1 text-xs text-ink/50">
                  <Calendar size={12} /> {new Date(job.eventDate).toLocaleDateString()}
                </span>
              )}
            </div>
          )}

          <div className="mt-2 flex flex-wrap gap-1.5">
            {job.languages?.map((lang) => (
              <Badge key={lang} tone="neutral">
                {lang}
              </Badge>
            ))}
          </div>

          <p className="mt-2 text-xs text-ink/40">Posted {timeAgo(job.postedAt)}</p>
        </div>
      </div>

      <div className="mt-3 flex gap-2 border-t border-ink/10 pt-3">
        <Button size="sm" onClick={() => onEasyApply(job)}>
          {isQuickCall ? "Join Now" : "Register"}
        </Button>
        <Button size="sm" variant="outline" onClick={() => onMessageRequest(job)}>
          Message Request
        </Button>
      </div>
    </Card>
  );
}
