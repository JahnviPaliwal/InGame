import { useState } from "react";
import { Award, Plus, Trash2 } from "lucide-react";
import Button from "../common/Button";
import Card from "../common/Card";
import Input from "../common/Input";
import Textarea from "../common/Textarea";
import { profileApi } from "../../api/profile";

const EMPTY_FORM = { title: "", date: "", description: "" };

export default function AchievementsSection({ achievements, editable, onRefresh }) {
  const [isAdding, setIsAdding] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  async function submit() {
    if (!form.title) return;
    await profileApi.addAchievement({ ...form, date: form.date || undefined });
    setIsAdding(false);
    setForm(EMPTY_FORM);
    onRefresh();
  }

  async function remove(id) {
    await profileApi.deleteAchievement(id);
    onRefresh();
  }

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-semibold">
          <Award size={18} /> Achievements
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
            placeholder="Title (e.g. MVP — Regional Qualifier)"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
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

      {achievements.length === 0 ? (
        <p className="mt-3 text-sm text-ink/40">No achievements added yet.</p>
      ) : (
        <div className="mt-2">
          {achievements.map((a) => (
            <div key={a._id} className="flex justify-between gap-3 border-b border-ink/5 py-3 last:border-none">
              <div>
                <p className="font-semibold">{a.title}</p>
                {a.date && <p className="text-xs text-ink/40">{new Date(a.date).getFullYear()}</p>}
                {a.description && <p className="mt-1 text-sm text-ink/80">{a.description}</p>}
              </div>
              {editable && (
                <button
                  onClick={() => remove(a._id)}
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
