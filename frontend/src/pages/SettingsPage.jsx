import { authApi } from "../api/auth";
import AccentPicker from "../components/settings/AccentPicker";
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, ShieldOff, Trash2 } from "lucide-react";
import Avatar from "../components/common/Avatar";
import Button from "../components/common/Button";
import Card from "../components/common/Card";
import Input from "../components/common/Input";
import Textarea from "../components/common/Textarea";
import PostCard from "../components/feed/PostCard";
import { useOwnProfile } from "../context/OwnProfileContext";
import { profileApi } from "../api/profile";
import { followApi } from "../api/follow";
import { postsApi } from "../api/posts";

function AccountSection() {
  const { profile, refresh } = useOwnProfile();
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (profile && !form) {
      setForm({
        name: profile.name,
        headline: profile.headline || "",
        location: profile.location || "",
        about: profile.about || "",
        photoUrl: profile.photoUrl || "",
        bannerUrl: profile.bannerUrl || "",
        email: profile.email || "",
        phone: profile.phone || "",
      });
    }
  }, [profile, form]);

  if (!form) return null;

  async function save() {
    setSaving(true);
    try {
      await profileApi.update(form);
      await refresh();
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className="p-6">
      <h2 className="font-semibold">Account</h2>
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <Input
          label="Headline"
          value={form.headline}
          onChange={(e) => setForm({ ...form, headline: e.target.value })}
        />
        <Input
          label="Location"
          value={form.location}
          onChange={(e) => setForm({ ...form, location: e.target.value })}
        />
        <Input label="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        <Input
          label="Photo URL"
          value={form.photoUrl}
          onChange={(e) => setForm({ ...form, photoUrl: e.target.value })}
        />
        <Input
          label="Banner URL"
          value={form.bannerUrl}
          onChange={(e) => setForm({ ...form, bannerUrl: e.target.value })}
          className="sm:col-span-2"
        />
        <Textarea
          label="About"
          rows={4}
          value={form.about}
          onChange={(e) => setForm({ ...form, about: e.target.value })}
          className="sm:col-span-2"
        />
      </div>
      <div className="mt-4 flex items-center justify-end gap-3">
        {saved && <span className="text-sm text-green-600">Saved!</span>}
        <Button onClick={save} disabled={saving}>
          {saving ? "Saving..." : "Save changes"}
        </Button>
      </div>
    </Card>
  );
}

function PostsSection() {
  const { profile } = useOwnProfile();
  const [posts, setPosts] = useState(null);

  useEffect(() => {
    if (!profile) return;
    postsApi.listByAuthor(profile._id, 1, 50).then((data) => setPosts(data.data));
  }, [profile]);

  function handleChange(updated) {
    setPosts((prev) => prev.map((p) => (p._id === updated._id ? updated : p)));
  }

  function handleDelete(id) {
    setPosts((prev) => prev.filter((p) => p._id !== id));
  }

  return (
    <Card className="p-6">
      <h2 className="font-semibold">Your posts</h2>
      <div className="mt-4 flex flex-col gap-3">
        {posts === null && <p className="text-sm text-ink/40">Loading...</p>}
        {posts?.length === 0 && <p className="text-sm text-ink/40">You haven't posted anything yet.</p>}
        {posts?.map((post) => (
          <PostCard key={post._id} post={post} onChange={handleChange} onDelete={handleDelete} />
        ))}
      </div>
    </Card>
  );
}

function FollowSection() {
  const { profile, refresh } = useOwnProfile();
  const [tab, setTab] = useState("followers"); // followers | following | requests
  const [people, setPeople] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    if (!profile) return;
    setPeople(null);
    setError("");
    if (tab === "requests") {
      followApi.incoming().then((data) => setPeople(data.data));
      return;
    }
    const fetcher = tab === "followers" ? profileApi.getFollowers : profileApi.getFollowing;
    fetcher(profile._id, { pageSize: 50 }).then((data) => setPeople(data.data));
  }, [profile?._id, tab]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(load, [load]);

  async function run(action) {
    setError("");
    try {
      await action();
      load();
      refresh();
    } catch (err) {
      setError(err.message);
    }
  }

  const tabs = [
    { id: "followers", label: "Followers" },
    { id: "following", label: "Following" },
    { id: "requests", label: "Requests" },
  ];
  const emptyText = {
    followers: "No followers yet.",
    following: "Not following anyone yet.",
    requests: "No pending follow requests.",
  }[tab];

  return (
    <Card className="p-6">
      <div className="flex flex-wrap items-center gap-4">
        <h2 className="font-semibold">Your network</h2>
        <div className="flex gap-1 bg-ink/5 p-1 text-sm">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`pad-btn px-3 py-1 ${tab === t.id ? "bg-paper shadow font-medium" : "text-ink/50"}`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>
      <p className="mt-2 text-xs text-ink/50">
        People need your approval to follow you. You can remove a follower, or unfollow someone, at any time.
      </p>
      {error && <p className="mt-2 text-xs text-red-400">{error}</p>}

      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {people === null && <p className="text-sm text-ink/40">Loading...</p>}
        {people?.length === 0 && <p className="text-sm text-ink/40">{emptyText}</p>}
        {people?.map((item) => {
          const person = tab === "requests" ? item.user : item;
          return (
            <div key={item._id} className="flex items-center gap-2 p-2 hover:bg-ink/[0.03]">
              <Link to={`/profile/${person._id}`} className="flex min-w-0 flex-1 items-center gap-2">
                <Avatar userId={person._id} src={person.photoUrl} name={person.name} size="sm" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{person.name}</p>
                  <p className="truncate text-xs text-ink/50">{person.headline}</p>
                </div>
              </Link>
              {tab === "requests" && (
                <>
                  <Button size="sm" onClick={() => run(() => followApi.accept(item._id))}>
                    Accept
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => run(() => followApi.decline(item._id))}>
                    Decline
                  </Button>
                </>
              )}
              {tab === "followers" && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => window.confirm(`Remove ${person.name} as a follower?`) && run(() => followApi.removeFollower(person._id))}
                >
                  Remove
                </Button>
              )}
              {tab === "following" && (
                <Button size="sm" variant="ghost" onClick={() => run(() => profileApi.toggleFollow(person._id))}>
                  Unfollow
                </Button>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}

function BlockedSection() {
  const [blocked, setBlocked] = useState(null);

  function load() {
    profileApi.getBlocked().then(setBlocked);
  }

  useEffect(load, []);

  async function unblock(id) {
    await profileApi.toggleBlock(id);
    load();
  }

  return (
    <Card className="p-6">
      <h2 className="font-semibold">Blocked accounts</h2>
      <div className="mt-4 flex flex-col gap-2">
        {blocked === null && <p className="text-sm text-ink/40">Loading...</p>}
        {blocked?.length === 0 && <p className="text-sm text-ink/40">You haven't blocked anyone.</p>}
        {blocked?.map((person) => (
          <div key={person._id} className="flex items-center justify-between p-2 hover:bg-ink/[0.03]">
            <div className="flex items-center gap-2">
              <Avatar userId={person._id} src={person.photoUrl} name={person.name} size="sm" />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{person.name}</p>
                <p className="truncate text-xs text-ink/50">{person.headline}</p>
              </div>
            </div>
            <Button size="sm" variant="outline" onClick={() => unblock(person._id)}>
              <ShieldOff size={14} /> Unblock
            </Button>
          </div>
        ))}
      </div>
    </Card>
  );
}

function DangerZoneSection() {
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    setDeleting(true);
    try {
      await profileApi.deleteAccount();
      // There's no login screen in this base layer, so "deleting your
      // account" hands the mock session to a different seeded user — a
      // full reload is the simplest way to reset every bit of app state.
      window.location.href = "/";
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Card className="border border-red-500/40 p-6">
      <h2 className="flex items-center gap-2 font-semibold text-red-400">
        <AlertTriangle size={18} /> Danger zone
      </h2>
      <p className="mt-2 text-sm text-ink/60">
        Deleting your account removes your profile, posts, comments, likes, and chats, and takes you
        out of everyone else's followers/following/blocked lists. This can't be undone.
      </p>
      <p className="mt-1 text-xs text-ink/40">
        Since this app has no login system yet, deleting your account will simply switch the mock
        session to a different seeded user afterward.
      </p>

      {!confirming ? (
        <Button variant="danger" size="sm" className="mt-4" onClick={() => setConfirming(true)}>
          <Trash2 size={14} /> Delete account
        </Button>
      ) : (
        <div className="mt-4 flex items-center gap-2">
          <Button variant="danger" size="sm" onClick={handleDelete} disabled={deleting}>
            {deleting ? "Deleting..." : "Yes, permanently delete my account"}
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setConfirming(false)}>
            Cancel
          </Button>
        </div>
      )}
    </Card>
  );
}

export default function SettingsPage() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-4">
      <h1 className="text-xl font-semibold">Settings</h1>
      <AccountSection />
      <FollowSection />
      <PostsSection />
      <BlockedSection />
      <AccentPicker />
      <Button
        variant="outline"
        className="self-start"
        onClick={async () => {
          await authApi.logout();
          window.location.assign("/");
        }}
      >
        Log out
      </Button>
      <DangerZoneSection />
    </div>
  );
}
