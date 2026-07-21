import { useRef, useState } from "react";
import { ImageUp, Trophy, X, Zap } from "lucide-react";
import Button from "../common/Button";
import Dropdown from "../common/Dropdown";
import Input from "../common/Input";
import Modal from "../common/Modal";
import Textarea from "../common/Textarea";
import { jobsApi } from "../../api/jobs";
import { uploadsApi } from "../../api/uploads";

const EVENT_TYPES = ["Bootcamp", "Tournament", "Championship", "Scrim", "Other"];
const DAY_OPTIONS = [
  { value: "today", label: "Today" },
  { value: "tomorrow", label: "Tomorrow" },
  { value: "day-after", label: "Day after tomorrow" },
];
const ACCEPTED_TYPES = "image/jpeg,image/png,image/gif";

const EMPTY_FORM = {
  category: "quick-call",
  game: "",
  gameIcon: "",
  description: "",
  // quick-call
  playersNeeded: "",
  gameLink: "",
  timingType: "immediate",
  scheduledDay: "today",
  scheduledTime: "",
  // event
  eventType: "Tournament",
  sponsor: "",
  venueType: "Online",
  venueLocation: "",
  eligibility: "",
  eventDate: "",
};

export default function PostJobModal({ isOpen, onClose, onCreated }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [languages, setLanguages] = useState([]);
  const [languageDraft, setLanguageDraft] = useState("");
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function addLanguage() {
    const lang = languageDraft.trim();
    if (!lang || languages.includes(lang)) return;
    setLanguages((prev) => [...prev, lang]);
    setLanguageDraft("");
  }

  function removeLanguage(lang) {
    setLanguages((prev) => prev.filter((l) => l !== lang));
  }

  async function handleIconSelected(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadsApi.uploadImage(file);
      update("gameIcon", url);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }

  function reset() {
    setForm(EMPTY_FORM);
    setLanguages([]);
    setLanguageDraft("");
    setError("");
  }

  function handleClose() {
    reset();
    onClose();
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!form.game.trim()) return setError("Game is required");
    if (languages.length === 0) return setError("At least one language is required");

    const payload = {
      category: form.category,
      game: form.game.trim(),
      gameIcon: form.gameIcon || undefined,
      languages,
      description: form.description || undefined,
    };

    if (form.category === "quick-call") {
      if (form.timingType === "scheduled" && !form.scheduledTime) {
        return setError("Pick a time for the scheduled call");
      }
      Object.assign(payload, {
        playersNeeded: form.playersNeeded ? Number(form.playersNeeded) : undefined,
        gameLink: form.gameLink || undefined,
        timingType: form.timingType,
        scheduledDay: form.timingType === "scheduled" ? form.scheduledDay : undefined,
        scheduledTime: form.timingType === "scheduled" ? form.scheduledTime : undefined,
      });
    } else {
      Object.assign(payload, {
        eventType: form.eventType,
        sponsor: form.sponsor || undefined,
        venueType: form.venueType,
        venueLocation: form.venueLocation || undefined,
        eligibility: form.eligibility || undefined,
        eventDate: form.eventDate || undefined,
      });
    }

    setSubmitting(true);
    try {
      const job = await jobsApi.create(payload);
      onCreated(job);
      handleClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Post" size="lg">
      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        {/* Category picker */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => update("category", "quick-call")}
            className={`flex flex-col items-center gap-1 rounded-lg border-2 p-4 text-center ${
              form.category === "quick-call" ? "border-brand-500 bg-brand-50" : "border-ink/10 hover:bg-ink/[0.03]"
            }`}
          >
            <Zap size={20} className={form.category === "quick-call" ? "text-brand-600" : "text-ink/50"} />
            <span className="text-sm font-medium">Call Freely</span>
            <span className="text-xs text-ink/40">Need players right now, or later today/tomorrow</span>
          </button>
          <button
            type="button"
            onClick={() => update("category", "event")}
            className={`flex flex-col items-center gap-1 rounded-lg border-2 p-4 text-center ${
              form.category === "event" ? "border-brand-500 bg-brand-50" : "border-ink/10 hover:bg-ink/[0.03]"
            }`}
          >
            <Trophy size={20} className={form.category === "event" ? "text-brand-600" : "text-ink/50"} />
            <span className="text-sm font-medium">Bootcamp / Tournament</span>
            <span className="text-xs text-ink/40">A proper event — sponsor, venue, eligibility</span>
          </button>
        </div>

        {/* Common: game + icon */}
        <div className="grid grid-cols-2 gap-3">
          <Input label="Game" value={form.game} onChange={(e) => update("game", e.target.value)} required />
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-ink/70">Game icon (optional)</label>
            <div className="flex items-center gap-2">
              <input ref={fileInputRef} type="file" accept={ACCEPTED_TYPES} hidden onChange={handleIconSelected} />
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
              >
                <ImageUp size={16} /> {uploading ? "Uploading..." : "Upload"}
              </Button>
              {form.gameIcon && <img src={form.gameIcon} alt="" className="h-8 w-8 rounded object-cover" />}
            </div>
          </div>
        </div>

        {form.category === "quick-call" ? (
          <>
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Players needed"
                type="number"
                min="1"
                value={form.playersNeeded}
                onChange={(e) => update("playersNeeded", e.target.value)}
              />
              <Input
                label="Link to the game (optional)"
                value={form.gameLink}
                onChange={(e) => update("gameLink", e.target.value)}
                placeholder="Lobby link, store page, etc."
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-ink/70">When</label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => update("timingType", "immediate")}
                  className={`flex-1 rounded-md border px-3 py-2 text-sm font-medium ${
                    form.timingType === "immediate" ? "border-brand-500 bg-brand-50 text-brand-600" : "border-ink/15 text-ink/60"
                  }`}
                >
                  Right now
                </button>
                <button
                  type="button"
                  onClick={() => update("timingType", "scheduled")}
                  className={`flex-1 rounded-md border px-3 py-2 text-sm font-medium ${
                    form.timingType === "scheduled" ? "border-brand-500 bg-brand-50 text-brand-600" : "border-ink/15 text-ink/60"
                  }`}
                >
                  Later
                </button>
              </div>
            </div>

            {form.timingType === "scheduled" && (
              <div className="grid grid-cols-2 gap-3">
                <Dropdown
                  options={DAY_OPTIONS}
                  value={form.scheduledDay}
                  onChange={(e) => update("scheduledDay", e.target.value)}
                />
                <Input
                  type="time"
                  value={form.scheduledTime}
                  onChange={(e) => update("scheduledTime", e.target.value)}
                />
              </div>
            )}
          </>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-ink/70">Event type</label>
                <Dropdown
                  options={EVENT_TYPES.map((t) => ({ label: t, value: t }))}
                  value={form.eventType}
                  onChange={(e) => update("eventType", e.target.value)}
                />
              </div>
              <Input
                label="Sponsor (optional)"
                value={form.sponsor}
                onChange={(e) => update("sponsor", e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-ink/70">Venue</label>
                <Dropdown
                  options={[
                    { value: "Online", label: "Online" },
                    { value: "Offline", label: "Offline" },
                  ]}
                  value={form.venueType}
                  onChange={(e) => update("venueType", e.target.value)}
                />
              </div>
              <Input
                label={form.venueType === "Offline" ? "Venue address" : "Platform / link"}
                value={form.venueLocation}
                onChange={(e) => update("venueLocation", e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Eligibility (optional)"
                value={form.eligibility}
                onChange={(e) => update("eligibility", e.target.value)}
                placeholder="e.g. Open to all ranks, 18+"
              />
              <Input type="date" label="Event date" value={form.eventDate} onChange={(e) => update("eventDate", e.target.value)} />
            </div>
          </>
        )}

        {/* Languages — compulsory in both forms */}
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-ink/70">Languages (required)</label>
          {languages.length > 0 && (
            <div className="mb-1 flex flex-wrap gap-1.5">
              {languages.map((lang) => (
                <span
                  key={lang}
                  className="flex items-center gap-1 rounded-full bg-brand-50 py-1 pl-3 pr-1.5 text-xs font-medium text-brand-600"
                >
                  {lang}
                  <button type="button" onClick={() => removeLanguage(lang)} className="rounded-full hover:bg-brand-100">
                    <X size={12} />
                  </button>
                </span>
              ))}
            </div>
          )}
          <div className="flex gap-2">
            <input
              value={languageDraft}
              onChange={(e) => setLanguageDraft(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addLanguage())}
              placeholder="e.g. English"
              className="flex-1 rounded-md border border-ink/20 px-3 py-2 text-sm outline-none focus:border-brand-500"
            />
            <Button type="button" variant="secondary" size="sm" onClick={addLanguage}>
              Add
            </Button>
          </div>
        </div>

        <Textarea
          label="Description (optional)"
          rows={3}
          value={form.description}
          onChange={(e) => update("description", e.target.value)}
        />

        {error && <p className="text-xs text-red-600">{error}</p>}

        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={submitting || uploading}>
            {submitting ? "Posting..." : "Post"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
