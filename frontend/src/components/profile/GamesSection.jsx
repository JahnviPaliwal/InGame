import { useRef, useState } from "react";
import { Gamepad2, ImageUp, Plus, Trash2 } from "lucide-react";
import Badge from "../common/Badge";
import Button from "../common/Button";
import Card from "../common/Card";
import Dropdown from "../common/Dropdown";
import Input from "../common/Input";
import Textarea from "../common/Textarea";
import { profileApi } from "../../api/profile";
import { uploadsApi } from "../../api/uploads";

const GAME_LEVELS = ["Beginner", "Intermediate", "Advanced", "Semi-Pro", "Professional"];
const ACCEPTED_TYPES = "image/jpeg,image/png,image/gif";

const EMPTY_FORM = { game: "", level: "Beginner", screenshot: "", description: "" };

export default function GamesSection({ games, editable, onRefresh }) {
  const [isAdding, setIsAdding] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);

  async function handleScreenshotSelected(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setError("");
    setUploading(true);
    try {
      const url = await uploadsApi.uploadImage(file);
      setForm((prev) => ({ ...prev, screenshot: url }));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }

  async function submit() {
    if (!form.game || !form.level) return;
    await profileApi.addGame(form);
    setIsAdding(false);
    setForm(EMPTY_FORM);
    onRefresh();
  }

  async function remove(id) {
    await profileApi.deleteGame(id);
    onRefresh();
  }

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-semibold">
          <Gamepad2 size={18} /> Games
        </h2>
        {editable && (
          <button onClick={() => setIsAdding((v) => !v)} className="rounded-full p-1.5 hover:bg-ink/5">
            <Plus size={18} />
          </button>
        )}
      </div>

      {isAdding && (
        <div className="mt-3 flex flex-col gap-2 rounded-md border border-ink/10 p-3">
          <Input
            placeholder="Game (e.g. Valorant)"
            value={form.game}
            onChange={(e) => setForm({ ...form, game: e.target.value })}
          />
          <Dropdown
            options={GAME_LEVELS.map((l) => ({ label: l, value: l }))}
            value={form.level}
            onChange={(e) => setForm({ ...form, level: e.target.value })}
          />
          <Textarea
            placeholder="Notes — rank, favorite role, achievements... (optional)"
            rows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />

          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept={ACCEPTED_TYPES}
              hidden
              onChange={handleScreenshotSelected}
            />
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
            >
              <ImageUp size={16} /> {uploading ? "Uploading..." : "Add screenshot"}
            </Button>
            {form.screenshot && (
              <img src={form.screenshot} alt="" className="h-10 w-10 rounded-md object-cover" />
            )}
          </div>
          {error && <p className="text-xs text-red-600">{error}</p>}

          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setIsAdding(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={submit} disabled={uploading}>
              Add
            </Button>
          </div>
        </div>
      )}

      {games.length === 0 ? (
        <p className="mt-3 text-sm text-ink/40">No games logged yet.</p>
      ) : (
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {games.map((entry) => (
            <div key={entry._id} className="flex gap-3 rounded-lg border border-ink/10 p-3">
              {entry.screenshot ? (
                <img src={entry.screenshot} alt={entry.game} className="h-16 w-16 shrink-0 rounded-md object-cover" />
              ) : (
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-md bg-ink/5 text-ink/30">
                  <Gamepad2 size={22} />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="truncate font-semibold">{entry.game}</p>
                  {editable && (
                    <button
                      onClick={() => remove(entry._id)}
                      className="shrink-0 rounded-full p-1 text-ink/40 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
                <Badge tone="brand" className="mt-1">
                  {entry.level}
                </Badge>
                {entry.description && <p className="mt-1 text-xs text-ink/60">{entry.description}</p>}
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
