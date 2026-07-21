import { useState } from "react";
import { Plus } from "lucide-react";
import Button from "../common/Button";
import Card from "../common/Card";
import SkillBadge from "./SkillBadge";
import { profileApi } from "../../api/profile";

export default function SkillsSection({ skills, editable, onRefresh }) {
  const [isAdding, setIsAdding] = useState(false);
  const [draft, setDraft] = useState("");

  async function submit() {
    if (!draft.trim()) return;
    await profileApi.addSkill(draft.trim());
    setDraft("");
    setIsAdding(false);
    onRefresh();
  }

  async function remove(name) {
    await profileApi.removeSkill(name);
    onRefresh();
  }

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">Skills</h2>
        {editable && (
          <button onClick={() => setIsAdding((v) => !v)} className="rounded-full p-1.5 hover:bg-ink/5">
            <Plus size={18} />
          </button>
        )}
      </div>

      {isAdding && (
        <div className="mt-3 flex gap-2">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submit()}
            placeholder="e.g. Aim Precision"
            className="flex-1 rounded-md border border-ink/20 px-3 py-1.5 text-sm outline-none focus:border-brand-500"
          />
          <Button size="sm" onClick={submit}>Add</Button>
        </div>
      )}

      {skills.length === 0 ? (
        <p className="mt-3 text-sm text-ink/40">No skills added yet.</p>
      ) : (
        <div className="mt-3 flex flex-wrap gap-2">
          {skills.map((skill) => (
            <SkillBadge key={skill} name={skill} onRemove={editable ? () => remove(skill) : undefined} />
          ))}
        </div>
      )}
    </Card>
  );
}
