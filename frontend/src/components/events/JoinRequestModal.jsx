import { useEffect, useState } from "react";
import Button from "../common/Button";
import Modal from "../common/Modal";
import Textarea from "../common/Textarea";
import { eventsApi } from "../../api/events";

export default function JoinRequestModal({ event, onClose, onSent }) {
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setMessage("");
    setError("");
  }, [event?._id]);

  async function send() {
    setSending(true);
    setError("");
    try {
      const request = await eventsApi.apply(event._id, message.trim());
      onSent(event, request);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <Modal isOpen={Boolean(event)} onClose={onClose} title={event ? `Join ${event.title || event.game}` : ""} size="sm">
      {event && (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-ink/70">
            {event.host?.name} will be notified and decides who gets a spot. You can add a short note — your
            skill level, role, availability.
          </p>
          <Textarea
            label="Message to the host (optional)"
            rows={4}
            maxLength={500}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Hey! I play support at around Gold rank and I'm free then."
            autoFocus
          />
          <p className="bg-ink/[0.04] p-2.5 text-xs text-ink/60">
            Being approved only gives you a spot in this game. Chatting and following are separate.
          </p>
          {error && <p className="text-xs text-red-400">{error}</p>}
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={send} disabled={sending}>
              {sending ? "Sending..." : "Send request"}
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
