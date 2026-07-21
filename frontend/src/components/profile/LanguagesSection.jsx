import { useState } from "react";
import { Plus } from "lucide-react";
import Badge from "../common/Badge";
import Button from "../common/Button";
import Card from "../common/Card";
import Dropdown from "../common/Dropdown";
import Input from "../common/Input";
import { profileApi } from "../../api/profile";

const PROFICIENCIES = ["Basic", "Conversational", "Professional", "Full professional", "Native"];

export default function LanguagesSection({ languages, editable, onRefresh }) {
  const [isAdding, setIsAdding] = useState(false);
  const [form, setForm] = useState({ name: "", proficiency: "Professional" });

  async function submit() {
    if (!form.name) return;
    await profileApi.addLanguage(form);
    setIsAdding(false);
    setForm({ name: "", proficiency: "Professional" });
    onRefresh();
  }

  async function remove(id) {
    await profileApi.deleteLanguage(id);
    onRefresh();
  }

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">Languages</h2>
        {editable && (
          <button onClick={() => setIsAdding((v) => !v)} className="rounded-full p-1.5 hover:bg-ink/5">
            <Plus size={18} />
          </button>
        )}
      </div>

      {isAdding && (
        <div className="mt-3 flex flex-col gap-2 rounded-md border border-ink/10 p-3">
          <Input placeholder="Language" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Dropdown
            options={PROFICIENCIES.map((p) => ({ label: p, value: p }))}
            value={form.proficiency}
            onChange={(e) => setForm({ ...form, proficiency: e.target.value })}
          />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setIsAdding(false)}>Cancel</Button>
            <Button size="sm" onClick={submit}>Add</Button>
          </div>
        </div>
      )}

      {languages.length === 0 ? (
        <p className="mt-3 text-sm text-ink/40">No languages added yet.</p>
      ) : (
        <div className="mt-3 flex flex-col gap-2">
          {languages.map((lang) => (
            <div key={lang._id} className="flex items-center justify-between">
              <span className="text-sm font-medium">{lang.name}</span>
              <div className="flex items-center gap-2">
                {lang.proficiency && <Badge>{lang.proficiency}</Badge>}
                {editable && (
                  <button onClick={() => remove(lang._id)} className="text-xs text-red-500 hover:underline">
                    Remove
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
