import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import Avatar from "../common/Avatar";
import Card from "../common/Card";
import CreateStatusModal from "../status/CreateStatusModal";
import StoryViewer from "../status/StoryViewer";
import { statusApi } from "../../api/status";
import { useOwnProfile } from "../../context/OwnProfileContext";

export default function StoryTray() {
  const { profile: me } = useOwnProfile();
  const [entries, setEntries] = useState(null);
  const [viewing, setViewing] = useState(null); // { user, statuses }
  const [showCreate, setShowCreate] = useState(false);

  function load() {
    statusApi.getFeed().then(setEntries);
  }

  useEffect(load, []);

  function handleCreated() {
    load();
  }

  function handleDeleted(statusId) {
    setEntries((prev) =>
      prev
        .map((e) => (e.user._id === viewing.user._id ? { ...e, statuses: e.statuses.filter((s) => s._id !== statusId) } : e))
        .filter((e) => e.statuses.length > 0)
    );
    setViewing((prev) => (prev ? { ...prev, statuses: prev.statuses.filter((s) => s._id !== statusId) } : prev));
  }

  const myEntry = entries?.find((e) => e.user._id === me?._id);
  const otherEntries = entries?.filter((e) => e.user._id !== me?._id) || [];

  return (
    <Card className="p-3">
      <div className="flex gap-3 overflow-x-auto pb-1">
        <button onClick={() => setShowCreate(true)} className="flex shrink-0 flex-col items-center gap-1">
          <div className="relative">
            <Avatar src={me?.photoUrl} name={me?.name || "You"} size="lg" />
            <span className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-brand-500 text-white ring-2 ring-paper">
              <Plus size={12} />
            </span>
          </div>
          <span className="max-w-[64px] truncate text-xs text-ink/60">Your status</span>
        </button>

        {myEntry && (
          <button
            onClick={() => setViewing(myEntry)}
            className="flex shrink-0 flex-col items-center gap-1"
          >
            <div className="rounded-full bg-gradient-to-tr from-signal to-brand-500 p-[2px]">
              <div className="rounded-full bg-paper p-[2px]">
                <Avatar src={me?.photoUrl} name={me?.name || "You"} size="lg" />
              </div>
            </div>
            <span className="max-w-[64px] truncate text-xs text-ink/60">You</span>
          </button>
        )}

        {otherEntries.map((entry) => (
          <button
            key={entry.user._id}
            onClick={() => setViewing(entry)}
            className="flex shrink-0 flex-col items-center gap-1"
          >
            <div className="rounded-full bg-gradient-to-tr from-signal to-brand-500 p-[2px]">
              <div className="rounded-full bg-paper p-[2px]">
                <Avatar src={entry.user.photoUrl} name={entry.user.name} size="lg" />
              </div>
            </div>
            <span className="max-w-[64px] truncate text-xs text-ink/60">{entry.user.name.split(" ")[0]}</span>
          </button>
        ))}
      </div>

      <CreateStatusModal isOpen={showCreate} onClose={() => setShowCreate(false)} onCreated={handleCreated} />

      {viewing && (
        <StoryViewer
          user={viewing.user}
          statuses={viewing.statuses}
          onClose={() => setViewing(null)}
          onDeleted={handleDeleted}
        />
      )}
    </Card>
  );
}
