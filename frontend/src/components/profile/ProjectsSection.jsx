import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import Button from "../common/Button";
import Card from "../common/Card";
import Input from "../common/Input";
import Textarea from "../common/Textarea";
import { profileApi } from "../../api/profile";

export default function ProjectsSection({ projects, editable, onRefresh }) {
  const [isAdding, setIsAdding] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", url: "" });

  async function submit() {
    if (!form.title) return;
    await profileApi.addProject(form);
    setIsAdding(false);
    setForm({ title: "", description: "", url: "" });
    onRefresh();
  }

  async function remove(id) {
    await profileApi.deleteProject(id);
    onRefresh();
  }

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">Projects</h2>
        {editable && (
          <button onClick={() => setIsAdding((v) => !v)} className="rounded-full p-1.5 hover:bg-ink/5">
            <Plus size={18} />
          </button>
        )}
      </div>

      {isAdding && (
        <div className="mt-3 flex flex-col gap-2 rounded-md border border-ink/10 p-3">
          <Input placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <Input placeholder="URL (optional)" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} />
          <Textarea placeholder="Description" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setIsAdding(false)}>Cancel</Button>
            <Button size="sm" onClick={submit}>Add</Button>
          </div>
        </div>
      )}

      {projects.length === 0 ? (
        <p className="mt-3 text-sm text-ink/40">No projects added yet.</p>
      ) : (
        <div className="mt-2">
          {projects.map((project) => (
            <div key={project._id} className="flex justify-between gap-3 border-b border-ink/5 py-3 last:border-none">
              <div>
                <p className="font-semibold">{project.title}</p>
                {project.url && (
                  <a href={project.url} target="_blank" rel="noreferrer" className="text-xs text-brand-500 hover:underline">
                    {project.url}
                  </a>
                )}
                {project.description && <p className="mt-1 text-sm text-ink/80">{project.description}</p>}
              </div>
              {editable && (
                <button
                  onClick={() => remove(project._id)}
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
