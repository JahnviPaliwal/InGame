import GameLogo from "../common/GameLogo";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Gamepad2,
  Link2,
  Mail,
  MessageCircle,
  Pencil,
  Sparkles,
  Phone,
  ShieldOff,
  UserCheck,
  UserPlus,
  UserX,
  MoreVertical,
} from "lucide-react";
import Avatar from "../common/Avatar";
import Button from "../common/Button";
import Card from "../common/Card";
import Input from "../common/Input";
import Modal from "../common/Modal";
import Textarea from "../common/Textarea";
import { useBonds } from "../../context/BondsContext";
import FollowListModal from "./FollowListModal";
import { profileApi } from "../../api/profile";
import { chatApi } from "../../api/chat";

export default function ProfileHeader({ profile, isOwnProfile, onUpdated }) {
  const navigate = useNavigate();
  const bonds = useBonds();
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [messaging, setMessaging] = useState(false);
  const [followBusy, setFollowBusy] = useState(false);
  const [blockBusy, setBlockBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [listTab, setListTab] = useState(null); // "followers" | "following" | null
  const [showContactInfo, setShowContactInfo] = useState(false);
  const [form, setForm] = useState({
    name: profile.name,
    headline: profile.headline || "",
    location: profile.location || "",
    about: profile.about || "",
    photoUrl: profile.photoUrl || "",
    bannerUrl: profile.bannerUrl || "",
  });

  async function save() {
    setSaving(true);
    try {
      const updated = await profileApi.update(form);
      onUpdated(updated);
      setIsEditing(false);
    } finally {
      setSaving(false);
    }
  }

  async function startChat() {
    setMessaging(true);
    setError("");
    try {
      const convo = await chatApi.start(profile._id);
      navigate(`/chat/${convo._id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setMessaging(false);
    }
  }

  async function toggleFollow() {
    setFollowBusy(true);
    try {
      await profileApi.toggleFollow(profile._id);
      onUpdated();
    } catch (err) {
      window.alert(err.message);
    } finally {
      setFollowBusy(false);
    }
  }

  async function toggleBlock() {
    setBlockBusy(true);
    try {
      await profileApi.toggleBlock(profile._id);
      onUpdated();
    } finally {
      setBlockBusy(false);
    }
  }

  function shareProfile() {
    const url = `${window.location.origin}/profile/${profile._id}`;
    navigator.clipboard?.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  const topGames = (profile.games || []).slice(0, 4);

  return (
    <Card accent="cyan" className="relative overflow-hidden">
      <div className="absolute right-3 top-3 z-10 flex flex-col items-end">
        <button type="button" onClick={() => setMenuOpen((v) => !v)} aria-label="Profile options" aria-expanded={menuOpen}
          className="rounded-full bg-black/50 p-1.5 text-white hover:bg-black/70">
          <MoreVertical size={16} />
        </button>
        {menuOpen && (
          <div className="mt-1 w-40 border border-fold-line bg-paper py-1 shadow-xl">
            <button type="button" onClick={shareProfile} className="flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-ink/5">
              <Link2 size={14} /> {copied ? "Link copied!" : "Share"}
            </button>
            {!isOwnProfile && (
              <button type="button" onClick={toggleBlock} disabled={blockBusy} className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-400 hover:bg-ink/5">
                {profile.isBlocked ? <ShieldOff size={14} /> : <UserX size={14} />}
                {profile.isBlocked ? "Unblock" : "Block"}
              </button>
            )}
          </div>
        )}
      </div>
      <div
        className="h-40 bg-gradient-to-br from-fold-indigo/45 via-fold-void to-brand-500/25 bg-cover bg-center sm:h-48"
        style={profile.bannerUrl ? { backgroundImage: `url(${profile.bannerUrl})` } : undefined}
      />
      <div className="px-6 pb-6">
        <div className="-mt-12 flex items-end justify-between">
          <Avatar userId={profile._id} src={profile.photoUrl} name={profile.name} size="xl" />

          {topGames.length > 0 && (
            <div className="mb-1 flex gap-2">
              {topGames.map((g) => (
                <GameLogo key={g._id} game={g.game} className="h-12 w-12 ring-2 ring-paper" />
              ))}
            </div>
          )}
        </div>

        {error && <p className="mt-2 text-xs text-red-400">{error}</p>}

        {isEditing ? (
          <div className="mt-4 flex flex-col gap-3">
            <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <Input
              label="Headline"
              value={form.headline}
              onChange={(e) => setForm({ ...form, headline: e.target.value })}
              placeholder="e.g. Valorant · 3 yr"
            />
            <Input
              label="Location"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
            <Input
              label="Photo URL"
              value={form.photoUrl}
              onChange={(e) => setForm({ ...form, photoUrl: e.target.value })}
            />
            <Input
              label="Banner URL"
              value={form.bannerUrl}
              onChange={(e) => setForm({ ...form, bannerUrl: e.target.value })}
            />
            <Textarea
              label="About"
              rows={4}
              value={form.about}
              onChange={(e) => setForm({ ...form, about: e.target.value })}
            />
            <div className="flex justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={() => setIsEditing(false)}>
                Cancel
              </Button>
              <Button size="sm" onClick={save} disabled={saving}>
                {saving ? "Saving..." : "Save"}
              </Button>
            </div>
          </div>
        ) : (
          <div className="mt-3">
            <h1 className="text-2xl font-semibold">{profile.name}</h1>
            {profile.headline && <p className="text-ink/80">{profile.headline}</p>}

            <p className="mt-1 text-sm text-ink/50">
              {profile.location}
              {profile.location && " · "}
              <button onClick={() => setShowContactInfo(true)} className="font-medium text-brand-500 hover:underline">
                Contact info
              </button>
            </p>

            <p className="mt-1 text-sm">
              <button onClick={() => setListTab("followers")} className="font-semibold text-brand-500 hover:underline">
                {profile.followerCount ?? 0} followers
              </button>{" "}
              ·{" "}
              <button onClick={() => setListTab("following")} className="font-semibold text-brand-500 hover:underline">
                {profile.followingCount ?? 0} following
              </button>
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              {isOwnProfile && (
                <>
                  <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
                    <Pencil size={14} /> Edit
                  </Button>
                  <Link to="/avatar">
                    <Button size="sm">
                      <Sparkles size={14} /> {profile.avatar ? "Edit avatar" : "Create avatar"}
                    </Button>
                  </Link>
                </>
              )}
              {!isOwnProfile && (
                <>
                  <Button
                    size="sm"
                    variant={profile.followStatus === "none" ? "primary" : "outline"}
                    onClick={toggleFollow}
                    disabled={followBusy || profile.isBlocked}
                    title={
                      profile.followStatus === "requested"
                        ? "Waiting for them to accept — click to cancel"
                        : profile.followStatus === "following"
                        ? "Click to unfollow"
                        : "They'll need to accept your follow request"
                    }
                  >
                    {profile.followStatus === "following" ? <UserCheck size={14} /> : <UserPlus size={14} />}
                    {profile.followStatus === "following"
                      ? "Following"
                      : profile.followStatus === "requested"
                      ? "Requested"
                      : "Follow"}
                  </Button>
                  {!profile.isBlocked && bonds.has(profile._id) && (
                    <Button size="sm" variant="outline" onClick={startChat} disabled={messaging}>
                      <MessageCircle size={14} /> Message
                    </Button>
                  )}
                </>
              )}
            </div>

            <p className="mt-3 select-all font-mono text-xs text-ink/30">ID: {profile._id}</p>
            {profile.about && <p className="mt-3 whitespace-pre-wrap text-sm text-ink/80">{profile.about}</p>}
          </div>
        )}
      </div>

      <Modal isOpen={showContactInfo} onClose={() => setShowContactInfo(false)} title="Contact info" size="sm">
        <div className="flex flex-col gap-3 text-sm">
          {profile.email && (
            <span className="flex items-center gap-2">
              <Mail size={14} className="text-ink/40" /> {profile.email}
            </span>
          )}
          {profile.phone && (
            <span className="flex items-center gap-2">
              <Phone size={14} className="text-ink/40" /> {profile.phone}
            </span>
          )}
          {!profile.email && !profile.phone && <p className="text-ink/40">No contact information added yet.</p>}
        </div>
      </Modal>

      <FollowListModal
        profileId={listTab ? profile._id : null}
        initialTab={listTab}
        onClose={() => setListTab(null)}
        showBonds={isOwnProfile}
      />
    </Card>
  );
}
