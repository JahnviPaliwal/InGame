import { useState } from "react";
import { Link } from "react-router-dom";
import { ShieldOff, UserCheck, UserPlus, UserX } from "lucide-react";
import Avatar from "../common/Avatar";
import Badge from "../common/Badge";
import Button from "../common/Button";
import Card from "../common/Card";
import { profileApi } from "../../api/profile";

export default function PersonCard({ person }) {
  const [isFollowing, setIsFollowing] = useState(person.isFollowing);
  const [isBlocked, setIsBlocked] = useState(person.isBlocked);
  const [followerCount, setFollowerCount] = useState(person.followerCount);
  const [busy, setBusy] = useState(false);

  async function toggleFollow() {
    setBusy(true);
    try {
      const result = await profileApi.toggleFollow(person._id);
      setIsFollowing(result.isFollowing);
      setFollowerCount(result.followerCount);
    } finally {
      setBusy(false);
    }
  }

  async function toggleBlock() {
    setBusy(true);
    try {
      const result = await profileApi.toggleBlock(person._id);
      setIsBlocked(result.isBlocked);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="flex flex-col items-center p-5 text-center">
      <Link to={`/profile/${person._id}`}>
        <Avatar src={person.photoUrl} name={person.name} size="lg" />
      </Link>
      <Link to={`/profile/${person._id}`} className="mt-3 font-semibold hover:underline">
        {person.name}
      </Link>
      {person.headline && <p className="mt-0.5 text-sm text-ink/60">{person.headline}</p>}
      {person.location && <p className="text-xs text-ink/40">{person.location}</p>}
      <p className="mt-1 text-xs text-ink/40">{followerCount} followers</p>

      {person.skills?.length > 0 && (
        <div className="mt-3 flex flex-wrap justify-center gap-1.5">
          {person.skills.slice(0, 3).map((skill) => (
            <Badge key={skill} tone="brand">
              {skill}
            </Badge>
          ))}
        </div>
      )}

      <div className="mt-4 flex w-full gap-2">
        {!isBlocked && (
          <Button
            size="sm"
            variant={isFollowing ? "outline" : "primary"}
            className="flex-1"
            onClick={toggleFollow}
            disabled={busy}
          >
            {isFollowing ? <UserCheck size={14} /> : <UserPlus size={14} />}
            {isFollowing ? "Following" : "Follow"}
          </Button>
        )}
        <Link
          to={`/profile/${person._id}`}
          className="flex flex-1 items-center justify-center rounded-full border border-ink/15 px-4 py-1.5 text-sm font-semibold text-ink/70 hover:bg-ink/5"
        >
          View
        </Link>
      </div>
      <button
        onClick={toggleBlock}
        disabled={busy}
        className="mt-2 flex items-center gap-1 text-xs text-ink/40 hover:text-red-600"
      >
        {isBlocked ? <ShieldOff size={12} /> : <UserX size={12} />}
        {isBlocked ? "Unblock" : "Block"}
      </button>
    </Card>
  );
}
