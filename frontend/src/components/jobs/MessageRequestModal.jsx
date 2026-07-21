import { useState } from "react";
import Button from "../common/Button";
import Modal from "../common/Modal";
import Textarea from "../common/Textarea";
import { jobsApi } from "../../api/jobs";

export default function MessageRequestModal({ job, onClose }) {
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (!job) return null;

  function handleClose() {
    setSubmitted(false);
    setMessage("");
    onClose();
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!message.trim()) return;
    setSubmitting(true);
    try {
      await jobsApi.sendMessageRequest(job._id, message.trim());
      setSubmitted(true);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal isOpen={Boolean(job)} onClose={handleClose} title={`Message request — ${job.game}`} size="sm">
      {submitted ? (
        <div className="flex flex-col items-center gap-3 py-6 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-green-600">✓</div>
          <p className="font-semibold">Request sent!</p>
          <p className="text-sm text-ink/60">{job.postedBy?.name} will see your message request.</p>
          <Button onClick={handleClose}>Done</Button>
        </div>
      ) : (
        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          <p className="text-sm text-ink/60">
            Send a short note about the <span className="font-medium text-ink">{job.game}</span> posting. This is a
            one-time request — full messaging is available separately via Chat.
          </p>

          <Textarea
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Hi, I'd love to join — a couple of quick questions..."
            maxLength={500}
          />

          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting || !message.trim()}>
              {submitting ? "Sending..." : "Send request"}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
