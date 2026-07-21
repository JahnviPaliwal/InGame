import { useState } from "react";
import Button from "../common/Button";
import Input from "../common/Input";
import Modal from "../common/Modal";
import Textarea from "../common/Textarea";
import { useOwnProfile } from "../../context/OwnProfileContext";
import { jobsApi } from "../../api/jobs";

export default function EasyApplyModal({ job, onClose }) {
  const { profile } = useOwnProfile();
  const isQuickCall = job?.category === "quick-call";

  const [resume, setResume] = useState(null);
  const [coverLetter, setCoverLetter] = useState("");
  const [phone, setPhone] = useState(profile?.phone || "");
  const [email, setEmail] = useState(profile?.email || "");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (!job) return null;

  function handleClose() {
    setSubmitted(false);
    setResume(null);
    setCoverLetter("");
    onClose();
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await jobsApi.apply({ jobId: job._id, resume, coverLetter, phone, email });
      setSubmitted(true);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal isOpen={Boolean(job)} onClose={handleClose} title={isQuickCall ? `Join — ${job.game}` : `Register — ${job.game}`}>
      {submitted ? (
        <div className="flex flex-col items-center gap-3 py-6 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-green-600">✓</div>
          <p className="font-semibold">{isQuickCall ? "You're in!" : "Registration submitted!"}</p>
          <p className="text-sm text-ink/60">
            {isQuickCall
              ? `The poster has been notified you're joining the ${job.game} call.`
              : `Your registration for the ${job.game} ${job.eventType?.toLowerCase()} has been sent.`}
          </p>
          <Button onClick={handleClose}>Done</Button>
        </div>
      ) : (
        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          <p className="text-sm text-ink/60">
            {isQuickCall ? "Joining the call for" : "Registering for"}{" "}
            <span className="font-medium text-ink">{job.game}</span>
          </p>

          {!isQuickCall && (
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-ink/70">Resume (optional)</label>
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={(e) => setResume(e.target.files?.[0] || null)}
                className="text-sm"
              />
            </div>
          )}

          <Textarea
            label={isQuickCall ? "Note (optional)" : "Cover letter (optional)"}
            rows={isQuickCall ? 2 : 4}
            value={coverLetter}
            onChange={(e) => setCoverLetter(e.target.value)}
            placeholder={isQuickCall ? "Anything the host should know?" : "Tell them why you're a great fit..."}
          />

          <Input label="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />

          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Submitting..." : isQuickCall ? "Join Now" : "Register"}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
