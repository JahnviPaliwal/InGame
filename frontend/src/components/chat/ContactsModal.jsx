import { useEffect, useState } from "react";
import { Users } from "lucide-react";
import Avatar from "../common/Avatar";
import Modal from "../common/Modal";
import { chatApi } from "../../api/chat";
import { profileApi } from "../../api/profile";

// "New chat": make a group, or pick one of your bonds.
export default function ContactsModal({ isOpen, onClose, onNewGroup, onStarted }) {
  const [people, setPeople] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    setError("");
    profileApi
      .getBonds()
      .then((res) => setPeople([...res.data].sort((a, b) => a.name.localeCompare(b.name))))
      .catch((err) => setError(err.message));
  }, [isOpen]);

  async function start(userId) {
    try {
      onStarted(await chatApi.start(userId));
    } catch (err) {
      setError(err.message);
    }
  }

  const row = "flex w-full items-center gap-3 px-2 py-2 text-left hover:bg-ink/5";

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="New chat" size="sm">
      <button type="button" onClick={onNewGroup} className={`${row} border-b border-fold-line font-semibold text-brand-500`}>
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-500/15">
          <Users size={16} />
        </span>
        Make group
      </button>
      {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
      <div className="max-h-80 overflow-y-auto overflow-x-hidden">
        {people === null && !error && <p className="p-2 text-sm text-ink/40">Loading...</p>}
        {people?.length === 0 && <p className="p-2 text-sm text-ink/40">No bonds yet. You can chat once you both follow each other.</p>}
        {people?.map((p) => (
          <button key={p._id} type="button" onClick={() => start(p._id)} className={row}>
            <Avatar userId={p._id} src={p.photoUrl} name={p.name} size="sm" />
            <span className="min-w-0 flex-1 truncate text-sm font-medium">{p.name}</span>
          </button>
        ))}
      </div>
    </Modal>
  );
}
