import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, Moon, ShieldOff, Sun, Trash2 } from "lucide-react";
import Avatar from "../components/common/Avatar";
import Button from "../components/common/Button";
import Card from "../components/common/Card";
import Input from "../components/common/Input";
import Textarea from "../components/common/Textarea";
import PostsSection from "../components/profile/PostsSection";
import { useOwnProfile } from "../context/OwnProfileContext";
import { useTheme } from "../context/ThemeContext";
import { profileApi } from "../api/profile";

function AppearanceSection() {
  const { theme, setTheme } = useTheme();

  const OPTIONS = [
    { value: "light", label: "Light", description: "White & light brown", icon: Sun },
    { value: "dark", label: "Dark", description: "Greys & dark brown", icon: Moon },
  ];

  return (
    <Card className="p-6">
      <h2 className="font-semibold">Appearance</h2>
      <p className="mt-1 text-sm text-ink/50">Choose how LinkNet looks on this device.</p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        {OPTIONS.map(({ value, label, description, icon: Icon }) => (
          <button
            key={value}
            onClick={() => setTheme(value)}
            className={`flex flex-col items-center gap-2 rounded-lg border-2 p-4 text-center transition-colors ${
              theme === value ? "border-brand-500 bg-brand-50" : "border-ink/10 hover:bg-ink/[0.03]"
            }`}
          >
            <Icon size={20} className={theme === value ? "text-brand-600" : "text-ink/50"} />
            <span className="text-sm font-medium">{label}</span>
            <span className="text-xs text-ink/40">{description}</span>
          </button>
        ))}
      </div>
    </Card>
  );
}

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
        <Textarea
          label="About"
          rows={4}
          value={form.about}
          onChange={(e) => setForm({ ...form, about: e.target.value })}
          className="sm:col-span-2"
        />
      </div>
      <p className="mt-2 text-xs text-ink/40">
        Profile photo, avatar frame, and banner images are managed from the Edit button on your{" "}
        <Link to="/profile" className="text-brand-500 hover:underline">
          profile page
        </Link>
        .
      </p>
      <div className="mt-4 flex items-center justify-end gap-3">
        {saved && <span className="text-sm text-green-600">Saved!</span>}
        <Button onClick={save} disabled={saving}>
          {saving ? "Saving..." : "Save changes"}
        </Button>
      </div>
    </Card>
  );
}

function YourPostsSection() {
  const { profile } = useOwnProfile();
  if (!profile) return null;
  return <PostsSection authorId={profile._id} title="Your posts" />;
}

function FollowSection() {
  const { profile } = useOwnProfile();
  const [tab, setTab] = useState("followers");
  const [people, setPeople] = useState(null);

  useEffect(() => {
    if (!profile) return;
    setPeople(null);
    const fetcher = tab === "followers" ? profileApi.getFollowers : profileApi.getFollowing;
    fetcher(profile._id, { pageSize: 50 }).then((data) => setPeople(data.data));
  }, [profile, tab]);

  return (
    <Card className="p-6">
      <div className="flex items-center gap-4">
        <h2 className="font-semibold">Your network</h2>
        <div className="flex gap-1 rounded-full bg-ink/5 p-1 text-sm">
          <button
            onClick={() => setTab("followers")}
            className={`rounded-full px-3 py-1 ${tab === "followers" ? "bg-paper shadow font-medium" : "text-ink/50"}`}
          >
            Followers
          </button>
          <button
            onClick={() => setTab("following")}
            className={`rounded-full px-3 py-1 ${tab === "following" ? "bg-paper shadow font-medium" : "text-ink/50"}`}
          >
            Following
          </button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {people === null && <p className="text-sm text-ink/40">Loading...</p>}
        {people?.length === 0 && (
          <p className="text-sm text-ink/40">
            {tab === "followers" ? "No followers yet." : "Not following anyone yet."}
          </p>
        )}
        {people?.map((person) => (
          <Link
            key={person._id}
            to={`/profile/${person._id}`}
            className="flex items-center gap-2 rounded-md p-2 hover:bg-ink/[0.03]"
          >
            <Avatar src={person.photoUrl} name={person.name} size="sm" />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{person.name}</p>
              <p className="truncate text-xs text-ink/50">{person.headline}</p>
            </div>
          </Link>
        ))}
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
          <div key={person._id} className="flex items-center justify-between rounded-md p-2 hover:bg-ink/[0.03]">
            <div className="flex items-center gap-2">
              <Avatar src={person.photoUrl} name={person.name} size="sm" />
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
    <Card className="border border-red-200 p-6">
      <h2 className="flex items-center gap-2 font-semibold text-red-700">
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
      <AppearanceSection />
      <AccountSection />
      <FollowSection />
      <YourPostsSection />
      <BlockedSection />
      <DangerZoneSection />
    </div>
  );
}
