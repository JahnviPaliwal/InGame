import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Calendar, Clock, Gamepad2, MapPin, Trophy, Users, Zap } from "lucide-react";
import Avatar from "../components/common/Avatar";
import Badge from "../components/common/Badge";
import Button from "../components/common/Button";
import Card from "../components/common/Card";
import EasyApplyModal from "../components/jobs/EasyApplyModal";
import MessageRequestModal from "../components/jobs/MessageRequestModal";
import { jobsApi } from "../api/jobs";

const DAY_LABELS = { today: "Today", tomorrow: "Tomorrow", "day-after": "Day after tomorrow" };

export default function JobDetailsPage() {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [messaging, setMessaging] = useState(false);

  useEffect(() => {
    setLoading(true);
    jobsApi
      .getById(id)
      .then(setJob)
      .catch(() => setJob(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p className="text-center text-sm text-ink/40">Loading...</p>;
  if (!job) {
    return (
      <div className="text-center text-sm text-ink/50">
        Not found.{" "}
        <Link to="/jobs" className="text-brand-500 hover:underline">
          Back
        </Link>
      </div>
    );
  }

  const isQuickCall = job.category === "quick-call";

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-4">
      <Card className="p-6">
        <div className="flex gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-md bg-ink/5">
            {job.gameIcon ? (
              <img src={job.gameIcon} alt={job.game} className="h-full w-full object-cover" />
            ) : (
              <Gamepad2 className="text-ink/30" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-semibold">{job.game}</h1>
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
            <p className="flex items-center gap-2 text-sm text-ink/60">
              Posted by
              <Link to={`/profile/${job.postedBy?._id}`} className="flex items-center gap-1.5 hover:underline">
                <Avatar src={job.postedBy?.photoUrl} name={job.postedBy?.name || "User"} size="sm" />
                {job.postedBy?.name}
              </Link>
            </p>
          </div>
        </div>

        <div className="mt-4 flex gap-2">
          <Button onClick={() => setApplying(true)}>{isQuickCall ? "Join Now" : "Register"}</Button>
          <Button variant="outline" onClick={() => setMessaging(true)}>
            Message Request
          </Button>
        </div>
      </Card>

      {isQuickCall ? (
        <Card className="p-6">
          <h2 className="mb-3 font-semibold">Call details</h2>
          <div className="flex flex-col gap-2 text-sm text-ink/80">
            {job.playersNeeded && (
              <p className="flex items-center gap-2">
                <Users size={16} className="text-ink/40" /> {job.playersNeeded} players needed
              </p>
            )}
            <p className="flex items-center gap-2">
              <Clock size={16} className="text-ink/40" />
              {job.timingType === "immediate"
                ? "Right now"
                : `${DAY_LABELS[job.scheduledDay] || job.scheduledDay} · ${job.scheduledTime}`}
            </p>
            {job.gameLink && (
              <p className="flex items-center gap-2">
                <a href={job.gameLink} target="_blank" rel="noreferrer" className="text-brand-500 hover:underline">
                  {job.gameLink}
                </a>
              </p>
            )}
          </div>
        </Card>
      ) : (
        <Card className="p-6">
          <h2 className="mb-3 font-semibold">Event details</h2>
          <div className="flex flex-col gap-2 text-sm text-ink/80">
            {job.sponsor && <p>Sponsored by {job.sponsor}</p>}
            <p className="flex items-center gap-2">
              <MapPin size={16} className="text-ink/40" /> {job.venueType}
              {job.venueLocation && ` — ${job.venueLocation}`}
            </p>
            {job.eventDate && (
              <p className="flex items-center gap-2">
                <Calendar size={16} className="text-ink/40" /> {new Date(job.eventDate).toLocaleDateString()}
              </p>
            )}
            {job.eligibility && <p>Eligibility: {job.eligibility}</p>}
          </div>
        </Card>
      )}

      <Card className="p-6">
        <h2 className="mb-2 font-semibold">Languages</h2>
        <div className="flex flex-wrap gap-2">
          {job.languages?.map((lang) => (
            <Badge key={lang} tone="brand">
              {lang}
            </Badge>
          ))}
        </div>
      </Card>

      {job.description && (
        <Card className="p-6">
          <h2 className="mb-2 font-semibold">Description</h2>
          <p className="whitespace-pre-wrap text-sm text-ink/80">{job.description}</p>
        </Card>
      )}

      <EasyApplyModal job={applying ? job : null} onClose={() => setApplying(false)} />
      <MessageRequestModal job={messaging ? job : null} onClose={() => setMessaging(false)} />
    </div>
  );
}
