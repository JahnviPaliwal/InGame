import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Camera,
  Gamepad2,
  ImageUp,
  Link2,
  Mail,
  MessageCircle,
  Pencil,
  Phone,
  ShieldOff,
  UserCheck,
  UserPlus,
  UserX,
  X,
} from "lucide-react";
import AvatarFrame, { AVATAR_FRAMES } from "./AvatarFrame";
import Button from "../common/Button";
import Card from "../common/Card";
import Input from "../common/Input";
import Modal from "../common/Modal";
import Textarea from "../common/Textarea";
import FollowListModal from "./FollowListModal";
import StoryViewer from "../status/StoryViewer";
import { profileApi } from "../../api/profile";
import { chatApi } from "../../api/chat";
import { statusApi } from "../../api/status";
import { uploadsApi } from "../../api/uploads";

const IMAGE_TYPES = "image/jpeg,image/png,image/gif";

export default function ProfileHeader({ profile, isOwnProfile, onUpdated }) {
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [messaging, setMessaging] = useState(false);
  const [followBusy, setFollowBusy] = useState(false);
  const [blockBusy, setBlockBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [listTab, setListTab] = useState(null); // "followers" | "following" | null
  const [showContactInfo, setShowContactInfo] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [bannerIndex, setBannerIndex] = useState(0);
  const [myStatuses, setMyStatuses] = useState([]);
  const [viewingStatuses, setViewingStatuses] = useState(false);

  const photoInputRef = useRef(null);
  const bannerInputRef = useRef(null);

  const [form, setForm] = useState({
    name: profile.name,
    headline: profile.headline || "",
    location: profile.location || "",
    about: profile.about || "",
    photoUrl: profile.photoUrl || "",
    bannerUrls: profile.bannerUrls || [],
    avatarFrame: profile.avatarFrame || "none",
  });

  const banners = profile.bannerUrls || [];

  // Cycle through multiple banner images, Telegram-style.
  useEffect(() => {
    if (banners.length < 2) return;
    const interval = setInterval(() => setBannerIndex((i) => (i + 1) % banners.length), 4000);
    return () => clearInterval(interval);
  }, [banners.length]);

  // Statuses are only ever fetched when you visit the profile (not
  // pushed anywhere else) — clicking into someone shows their status
  // ring right here, same as tapping a contact's photo in WhatsApp.
  useEffect(() => {
    statusApi.getForUser(profile._id).then(setMyStatuses);
  }, [profile._id]);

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

  async function handlePhotoSelected(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploadingPhoto(true);
    setError("");
    try {
      const url = await uploadsApi.uploadImage(file);
      setForm((prev) => ({ ...prev, photoUrl: url }));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploadingPhoto(false);
    }
  }

  async function handleBannerSelected(e) {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (files.length === 0) return;
    setUploadingBanner(true);
    setError("");
    try {
      for (const file of files) {
        const url = await uploadsApi.uploadImage(file);
        setForm((prev) => ({ ...prev, bannerUrls: [...prev.bannerUrls, url] }));
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setUploadingBanner(false);
    }
  }

  function removeBanner(index) {
    setForm((prev) => ({ ...prev, bannerUrls: prev.bannerUrls.filter((_, i) => i !== index) }));
  }

  function handleStatusCreated() {
    statusApi.getForUser(profile._id).then(setMyStatuses);
  }

  const topGames = (profile.games || []).slice(0, 5);
  const hasStatuses = myStatuses.length > 0;

  return (
    <Card className="overflow-hidden">
      <div
        className="relative h-40 bg-brand-100 bg-cover bg-center transition-all duration-700 sm:h-48"
        style={banners[bannerIndex] ? { backgroundImage: `url(${banners[bannerIndex]})` } : undefined}
      >
        {banners.length > 1 && (
          <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1">
            {banners.map((_, i) => (
              <span key={i} className={`h-1.5 w-1.5 rounded-full ${i === bannerIndex ? "bg-white" : "bg-white/40"}`} />
            ))}
          </div>
        )}
      </div>

      <div className="px-6 pb-6">
        <div className="-mt-12 flex items-end justify-between">
          <div className="relative">
            {hasStatuses && !isEditing ? (
              <button onClick={() => setViewingStatuses(true)} className="block rounded-full">
                <div className="rounded-full bg-gradient-to-tr from-signal to-brand-500 p-[3px]">
                  <div className="rounded-full bg-paper p-[2px]">
                    <AvatarFrame frame={profile.avatarFrame} photoUrl={profile.photoUrl} name={profile.name} />
                  </div>
                </div>
              </button>
            ) : (
              <AvatarFrame frame={profile.avatarFrame} photoUrl={profile.photoUrl} name={profile.name} />
            )}

            {isEditing && (
              <>
                <input ref={photoInputRef} type="file" accept={IMAGE_TYPES} hidden onChange={handlePhotoSelected} />
                <button
                  onClick={() => photoInputRef.current?.click()}
                  disabled={uploadingPhoto}
                  className="absolute bottom-1 right-1 flex h-8 w-8 items-center justify-center rounded-full bg-brand-500 text-white shadow"
                  title="Change photo"
                >
                  <Camera size={14} />
                </button>
              </>
            )}
          </div>

          {/* Small square icons for the games this person plays, like app
              icons — reuses each game's screenshot as its icon so there's
              no dependency on hotlinking real game-logo artwork. */}
          {topGames.length > 0 && !isEditing && (
            <div className="mb-1 flex gap-2">
              {topGames.map((g) => (
                <div
                  key={g._id}
                  title={g.game}
                  className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-lg bg-brand-100 shadow-sm ring-2 ring-paper"
                >
                  {g.screenshot ? (
                    <img src={g.screenshot} alt={g.game} className="h-full w-full object-cover" />
                  ) : (
                    <Gamepad2 size={20} className="text-brand-600" />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {error && <p className="mt-2 text-xs text-red-600">{error}</p>}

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

            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-ink/70">Avatar frame</label>
              <div className="flex gap-2">
                {AVATAR_FRAMES.map((f) => (
                  <button
                    key={f.value}
                    onClick={() => setForm({ ...form, avatarFrame: f.value })}
                    className={`rounded-full border px-3 py-1 text-xs font-medium ${
                      form.avatarFrame === f.value ? "border-brand-500 bg-brand-50 text-brand-600" : "border-ink/15 text-ink/60"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-ink/70">
                Banner images <span className="font-normal text-ink/40">(multiple cycle automatically)</span>
              </label>
              {form.bannerUrls.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {form.bannerUrls.map((url, i) => (
                    <div key={url + i} className="relative">
                      <img src={url} alt="" className="h-14 w-24 rounded-md object-cover" />
                      <button
                        onClick={() => removeBanner(i)}
                        className="absolute -right-1 -top-1 rounded-full bg-black/60 p-0.5 text-white hover:bg-black/80"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <input ref={bannerInputRef} type="file" accept={IMAGE_TYPES} multiple hidden onChange={handleBannerSelected} />
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="mt-1 w-fit"
                onClick={() => bannerInputRef.current?.click()}
                disabled={uploadingBanner}
              >
                <ImageUp size={16} /> {uploadingBanner ? "Uploading..." : "Add banner image"}
              </Button>
            </div>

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
              <Button size="sm" onClick={save} disabled={saving || uploadingPhoto || uploadingBanner}>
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
              <Button size="sm" variant="ghost" onClick={shareProfile}>
                <Link2 size={14} /> {copied ? "Link copied!" : "Share"}
              </Button>
              {isOwnProfile && (
                <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
                  <Pencil size={14} /> Edit
                </Button>
              )}
              {!isOwnProfile && (
                <>
                  <Button
                    size="sm"
                    variant={profile.isFollowing ? "outline" : "primary"}
                    onClick={toggleFollow}
                    disabled={followBusy}
                  >
                    {profile.isFollowing ? <UserCheck size={14} /> : <UserPlus size={14} />}
                    {profile.isFollowing ? "Following" : "Follow"}
                  </Button>
                  {!profile.isBlocked && (
                    <Button size="sm" variant="outline" onClick={startChat} disabled={messaging}>
                      <MessageCircle size={14} /> Message
                    </Button>
                  )}
                  <Button size="sm" variant="ghost" onClick={toggleBlock} disabled={blockBusy}>
                    {profile.isBlocked ? <ShieldOff size={14} /> : <UserX size={14} />}
                    {profile.isBlocked ? "Unblock" : "Block"}
                  </Button>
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
      />

      {viewingStatuses && hasStatuses && (
        <StoryViewer
          user={profile}
          statuses={myStatuses}
          onClose={() => setViewingStatuses(false)}
          onDeleted={handleStatusCreated}
        />
      )}
    </Card>
  );
}
