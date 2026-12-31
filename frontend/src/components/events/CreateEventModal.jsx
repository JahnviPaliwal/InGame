import { useEffect, useState } from "react";
import clsx from "clsx";
import { CalendarClock, Plus, Zap } from "lucide-react";
import Button from "../common/Button";
import Dropdown from "../common/Dropdown";
import Input from "../common/Input";
import Modal from "../common/Modal";
import Textarea from "../common/Textarea";
import { eventsApi } from "../../api/events";
import { LANGUAGE_OPTIONS, LEVELS, MAX_TIMER, MIN_TIMER, POPULAR_GAMES, TIMER_PRESETS } from "./eventMeta";

const EMPTY = {
  game: "",
  title: "",
  level: "Any level",
  playersNeeded: 3,
  languages: ["English"],
  description: "",
  roomInfo: "",
  timerMinutes: 30,
  startsAt: "", // value of a datetime-local input
};

// datetime-local wants "YYYY-MM-DDTHH:mm" in local time.
function localInputValue(date) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function Chip({ active, children, ...props }) {
  return (
    <button
      type="button"
      className={clsx(
        "pad-btn border px-3 py-1 text-xs font-medium",
        active ? "border-brand-500 bg-brand-50 text-brand-600" : "border-ink/15 text-ink/60 hover:bg-ink/5"
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export default function CreateEventModal({ isOpen, initialKind = "live", onClose, onCreated }) {
  const [kind, setKind] = useState(initialKind);
  const [form, setForm] = useState(EMPTY);
  const [customLanguage, setCustomLanguage] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      setKind(initialKind);
      setForm({ ...EMPTY, startsAt: localInputValue(new Date(Date.now() + 24 * 60 * 60 * 1000)) });
      setCustomLanguage("");
      setError("");
    }
  }, [isOpen, initialKind]);

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  function toggleLanguage(lang) {
    set({
      languages: form.languages.includes(lang) ? form.languages.filter((l) => l !== lang) : [...form.languages, lang],
    });
  }

  function addCustomLanguage() {
    const lang = customLanguage.trim();
    if (lang && !form.languages.some((l) => l.toLowerCase() === lang.toLowerCase())) {
      set({ languages: [...form.languages, lang.slice(0, 30)] });
    }
    setCustomLanguage("");
  }

  const extraLanguages = form.languages.filter((l) => !LANGUAGE_OPTIONS.includes(l));

  async function submit() {
    setError("");
    if (!form.game.trim()) return setError("Pick the game this is for");
    const players = Number(form.playersNeeded);
    if (!Number.isInteger(players) || players < 1 || players > 99) return setError("Players needed must be 1–99");
    if (form.languages.length === 0) return setError("Pick at least one language");

    const payload = {
      kind,
      game: form.game.trim(),
      title: form.title.trim(),
      level: form.level,
      playersNeeded: players,
      languages: form.languages,
      description: form.description.trim(),
      roomInfo: form.roomInfo.trim(),
    };

    if (kind === "live") {
      const minutes = Number(form.timerMinutes);
      if (!Number.isInteger(minutes) || minutes < MIN_TIMER || minutes > MAX_TIMER) {
        return setError(`Timer must be ${MIN_TIMER}–${MAX_TIMER} minutes`);
      }
      payload.timerMinutes = minutes;
    } else {
      if (!form.startsAt) return setError("Pick a date and time");
      const start = new Date(form.startsAt);
      if (Number.isNaN(start.getTime()) || start.getTime() < Date.now() + 60 * 1000) {
        return setError("The event has to start in the future");
      }
      payload.startsAt = start.toISOString();
    }

    setSaving(true);
    try {
      const created = await eventsApi.create(payload);
      onCreated(created);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={kind === "live" ? "Start a quick game" : "Schedule an event"}>
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-2 bg-ink/[0.05] p-1">
          {[
            { value: "live", label: "Live quick game", icon: Zap },
            { value: "scheduled", label: "Upcoming event", icon: CalendarClock },
          ].map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              type="button"
              onClick={() => setKind(value)}
              className={clsx(
                "flex items-center justify-center gap-1.5 py-1.5 text-sm font-medium",
                kind === value ? "bg-brand-500/15 text-white shadow-[inset_0_2px_0_rgb(var(--brand-500))]" : "text-ink/60 hover:text-ink"
              )}
            >
              <Icon size={14} /> {label}
            </button>
          ))}
        </div>

        <Input
          label="Game"
          list="popular-games"
          value={form.game}
          onChange={(e) => set({ game: e.target.value })}
          placeholder="e.g. Valorant"
          maxLength={60}
        />
        <datalist id="popular-games">
          {POPULAR_GAMES.map((g) => (
            <option key={g} value={g} />
          ))}
        </datalist>

        <Input
          label="Title (optional)"
          value={form.title}
          onChange={(e) => set({ title: e.target.value })}
          placeholder={kind === "live" ? "Ranked grind, need 2 more" : "Friday night customs"}
          maxLength={80}
        />

        {kind === "live" ? (
          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-ink/60">Timer — how long is the room open?</span>
            <div className="flex flex-wrap items-center gap-2">
              {TIMER_PRESETS.map((m) => (
                <Chip key={m} active={Number(form.timerMinutes) === m} onClick={() => set({ timerMinutes: m })}>
                  {m >= 60 ? `${m / 60} h` : `${m} min`}
                </Chip>
              ))}
              <span className="flex items-center gap-1.5 text-xs text-ink/60">
                or
                <input
                  type="number"
                  min={MIN_TIMER}
                  max={MAX_TIMER}
                  value={form.timerMinutes}
                  onChange={(e) => set({ timerMinutes: e.target.value })}
                  className="w-20 border border-ink/20 px-2 py-1 text-sm outline-none focus:border-brand-500"
                />
                minutes
              </span>
            </div>
            <p className="text-xs text-ink/50">
              The room opens right away and closes when the timer runs out ({MIN_TIMER}–{MAX_TIMER} minutes).
            </p>
          </div>
        ) : (
          <Input
            label="Date & time"
            type="datetime-local"
            value={form.startsAt}
            min={localInputValue(new Date())}
            onChange={(e) => set({ startsAt: e.target.value })}
          />
        )}

        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-ink/60">Level you're looking for</span>
            <Dropdown
              value={form.level}
              onChange={(e) => set({ level: e.target.value })}
              options={LEVELS.map((l) => ({ value: l, label: l }))}
            />
          </div>
          <Input
            label="Players needed"
            type="number"
            min={1}
            max={99}
            value={form.playersNeeded}
            onChange={(e) => set({ playersNeeded: e.target.value })}
          />
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-ink/60">Languages players should speak</span>
          <div className="flex flex-wrap gap-1.5">
            {[...LANGUAGE_OPTIONS, ...extraLanguages].map((lang) => (
              <Chip key={lang} active={form.languages.includes(lang)} onClick={() => toggleLanguage(lang)}>
                {lang}
              </Chip>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <input
              value={customLanguage}
              onChange={(e) => setCustomLanguage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addCustomLanguage();
                }
              }}
              placeholder="Another language"
              maxLength={30}
              className="w-44 border border-ink/20 px-2.5 py-1.5 text-sm outline-none focus:border-brand-500"
            />
            <Button type="button" size="sm" variant="ghost" onClick={addCustomLanguage}>
              <Plus size={14} /> Add
            </Button>
          </div>
        </div>

        <Textarea
          label="Details (optional)"
          rows={3}
          maxLength={1000}
          value={form.description}
          onChange={(e) => set({ description: e.target.value })}
          placeholder="Mode, map, voice chat, what you expect from players…"
        />

        <Input
          label="Lobby code or invite link (optional)"
          value={form.roomInfo}
          onChange={(e) => set({ roomInfo: e.target.value })}
          placeholder="Only you and players you approve will see this"
          maxLength={300}
        />

        {error && <p className="text-sm text-red-400">{error}</p>}

        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={saving}>
            {saving ? "Creating..." : kind === "live" ? "Go live" : "Schedule event"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
