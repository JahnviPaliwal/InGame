import { Link } from "react-router-dom";
import Card from "../common/Card";
import Avatar from "../common/Avatar";
import Badge from "../common/Badge";
import { useOwnProfile } from "../../context/OwnProfileContext";

export default function ProfileSidebar() {
  const { profile, loading } = useOwnProfile();

  if (loading || !profile) {
    return (
      <Card className="h-56 animate-pulse p-4">
        <div className="h-16 rounded bg-ink/5" />
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      <div
        className="h-14 bg-brand-100 bg-cover bg-center"
        style={profile.bannerUrls?.[0] ? { backgroundImage: `url(${profile.bannerUrls[0]})` } : undefined}
      />
      <div className="flex flex-col items-center px-4 pb-4 -mt-8">
        <Link to="/profile">
          <Avatar src={profile.photoUrl} name={profile.name} size="lg" />
        </Link>
        <Link to="/profile" className="mt-2 text-center font-semibold hover:underline">
          {profile.name}
        </Link>
        <p className="text-center text-sm text-ink/60">{profile.headline}</p>

        <div className="mt-4 w-full border-t border-ink/10 pt-3 text-sm">
          <div className="flex justify-between text-ink/60">
            <span>Followers</span>
            <span className="font-semibold text-brand-500">{profile.followerCount ?? 0}</span>
          </div>
          <div className="mt-1 flex justify-between text-ink/60">
            <span>Following</span>
            <span className="font-semibold text-brand-500">{profile.followingCount ?? 0}</span>
          </div>
          <div className="mt-1 flex justify-between text-ink/60">
            <span>Games</span>
            <span className="font-semibold text-brand-500">{profile.games.length}</span>
          </div>
        </div>

        {profile.skills.length > 0 && (
          <div className="mt-3 flex w-full flex-wrap gap-1.5">
            {profile.skills.slice(0, 5).map((skill) => (
              <Badge key={skill} tone="brand">
                {skill}
              </Badge>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}
