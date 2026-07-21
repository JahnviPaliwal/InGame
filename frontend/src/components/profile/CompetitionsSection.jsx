import { useState } from "react";
import { Plus, Trash2, Trophy } from "lucide-react";
import Badge from "../common/Badge";
import Button from "../common/Button";
import Card from "../common/Card";
import Dropdown from "../common/Dropdown";
import Input from "../common/Input";
import Textarea from "../common/Textarea";
import { profileApi } from "../../api/profile";

const COMPETITION_TYPES = ["League", "Tournament", "Championship", "Scrim", "Other"];

const EMPTY_FORM = { name: "", type: "Tournament", game: "", placement: "", date: "", organizer: "", description: "" };

export default function CompetitionsSection({ competitions, editable, onRefresh }) {
  const [isAdding, setIsAdding] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  async function submit() {
    if (!form.name) return;
    await profileApi.addCompetition({ ...form, date: form.date || undefined });
    setIsAdding(false);
    setForm(EMPTY_FORM);
    onRefresh();
  }

  async function remove(id) {
    await profileApi.deleteCompetition(id);
    onRefresh();
  }

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-semibold">
          <Trophy size={18} /> Competitions & Leagues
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
            placeholder="Name (e.g. Regional Qualifier)"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-2">
            <Dropdown
              options={COMPETITION_TYPES.map((t) => ({ label: t, value: t }))}
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
            />
            <Input placeholder="Game" value={form.game} onChange={(e) => setForm({ ...form, game: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Input
              placeholder="Placement (e.g. Top 8)"
              value={form.placement}
              onChange={(e) => setForm({ ...form, placement: e.target.value })}
            />
            <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </div>
          <Input
            placeholder="Organizer (optional)"
            value={form.organizer}
            onChange={(e) => setForm({ ...form, organizer: e.target.value })}
          />
          <Textarea
            placeholder="Notes (optional)"
            rows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setIsAdding(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={submit}>
              Add
            </Button>
          </div>
        </div>
      )}

      {competitions.length === 0 ? (
        <p className="mt-3 text-sm text-ink/40">No competitions logged yet.</p>
      ) : (
        <div className="mt-2">
          {competitions.map((c) => (
            <div key={c._id} className="flex justify-between gap-3 border-b border-ink/5 py-3 last:border-none">
              <div>
                <p className="font-semibold">{c.name}</p>
                <p className="text-sm text-ink/70">
                  {c.game && `${c.game} · `}
                  {c.type}
                  {c.organizer && ` · ${c.organizer}`}
                </p>
                <div className="mt-1 flex items-center gap-2">
                  {c.placement && <Badge tone="brand">{c.placement}</Badge>}
                  {c.date && <span className="text-xs text-ink/40">{new Date(c.date).getFullYear()}</span>}
                </div>
                {c.description && <p className="mt-1 text-sm text-ink/80">{c.description}</p>}
              </div>
              {editable && (
                <button
                  onClick={() => remove(c._id)}
                  className="h-fit rounded-full p-1.5 text-ink/40 hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
