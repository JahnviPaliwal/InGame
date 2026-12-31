import GameLogo from "../common/GameLogo";
import { useState } from "react";
import { Link } from "react-router-dom";
import { UserCheck, UserPlus } from "lucide-react";
import Avatar from "../common/Avatar";
import Button from "../common/Button";
import Card from "../common/Card";
import { profileApi } from "../../api/profile";

export default function PersonCard({ person }) {
  const [followStatus, setFollowStatus] = useState(person.followStatus || (person.isFollowing ? "following" : "none"));
  const isBlocked = person.isBlocked;
  const [followerCount, setFollowerCount] = useState(person.followerCount);
  const [busy, setBusy] = useState(false);

  async function toggleFollow() {
    setBusy(true);
    try {
      const result = await profileApi.toggleFollow(person._id);
      setFollowStatus(result.followStatus);
      setFollowerCount(result.followerCount);
    } catch (err) {
      window.alert(err.message);
    } finally {
      setBusy(false);
    }
  }

  const games = (person.games || []).slice(0, 3);

  return (
    <Card hover className="flex flex-col px-4 pb-8 pt-5">
      <div className="flex flex-1 items-stretch justify-between gap-3 px-2">
        <div className="flex min-w-0 flex-col items-center text-center">
          <Link to={`/profile/${person._id}`}>
            <Avatar userId={person._id} src={person.photoUrl} name={person.name} size="lg" />
          </Link>
          <Link to={`/profile/${person._id}`} className="mt-2 font-semibold hover:underline">
            {person.name}
          </Link>
          {person.location && <p className="text-xs text-ink/40">{person.location}</p>}
          <p className="text-xs text-ink/40">{followerCount} followers</p>
        </div>

        <div className="flex w-36 shrink-0 flex-col justify-between gap-4">
          <div>
          {/* The games on this person's profile */}
          {games.length > 0 && (
            <ul className="flex justify-end gap-2">
              {games.map((g) => (
                <li key={g._id}>
                  <GameLogo game={g.game} className="h-11 w-11 rounded-full" />
                </li>
              ))}
            </ul>
          )}
          </div>
          <div className="flex flex-col gap-2">
          {!isBlocked && (
            <Button
              size="sm"
              variant={followStatus === "none" ? "primary" : "outline"}
              onClick={toggleFollow}
              disabled={busy}
            >
              {followStatus === "following" ? <UserCheck size={14} /> : <UserPlus size={14} />}
              {followStatus === "following" ? "Following" : followStatus === "requested" ? "Requested" : "Follow"}
            </Button>
          )}
          <Link
            to={`/profile/${person._id}`}
            className="clip-fold-sm border border-fold-line bg-fold-void py-1.5 text-center text-sm font-semibold text-ink/70 hover:bg-ink/5"
          >
            View
          </Link>
          </div>
        </div>
      </div>
    </Card>
  );
}
