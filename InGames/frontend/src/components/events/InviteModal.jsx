import { useEffect, useState } from "react";
import Avatar from "../common/Avatar";
import Button from "../common/Button";
import Modal from "../common/Modal";
import { eventsApi } from "../../api/events";
import { profileApi } from "../../api/profile";

// Shown right after creating an event: invite your bonds one by one.
export default function InviteModal({ event, onClose }) {
  const [bonds, setBonds] = useState(null);
  const [sent, setSent] = useState({});
  const [error, setError] = useState("");

  useEffect(() => {
    if (!event) return;
    profileApi
      .getBonds()
      .then((res) => setBonds(res.data))
      .catch((err) => setError(err.message));
  }, [event?._id]); // eslint-disable-line react-hooks/exhaustive-deps

  async function invite(userId) {
    setError("");
    try {
      await eventsApi.invite(event._id, userId);
      setSent((prev) => ({ ...prev, [userId]: true }));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <Modal isOpen={Boolean(event)} onClose={onClose} title="Invite your bonds" size="sm">
      {error && <p className="mb-2 text-xs text-red-400">{error}</p>}
      {bonds === null && !error && <p className="text-sm text-ink/40">Loading...</p>}
      {bonds?.length === 0 && <p className="text-sm text-ink/40">You have no bonds yet.</p>}
      <ul className="max-h-80 overflow-y-auto">
        {bonds?.map((person) => (
          <li key={person._id} className="flex items-center gap-3 py-2">
            <Avatar userId={person._id} src={person.photoUrl} name={person.name} size="sm" />
            <span className="min-w-0 flex-1 truncate text-sm font-medium">{person.name}</span>
            <Button size="sm" variant={sent[person._id] ? "outline" : "primary"} disabled={sent[person._id]} onClick={() => invite(person._id)}>
              {sent[person._id] ? "Invited" : "Invite"}
            </Button>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex justify-end">
        <Button size="sm" variant="ghost" onClick={onClose}>Done</Button>
      </div>
    </Modal>
  );
}
