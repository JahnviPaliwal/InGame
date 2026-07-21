import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import Button from "../common/Button";
import Card from "../common/Card";
import Input from "../common/Input";
import { profileApi } from "../../api/profile";

export default function CertificationsSection({ certifications, editable, onRefresh }) {
  const [isAdding, setIsAdding] = useState(false);
  const [form, setForm] = useState({ name: "", organization: "", credentialId: "" });

  async function submit() {
    if (!form.name || !form.organization) return;
    await profileApi.addCertification(form);
    setIsAdding(false);
    setForm({ name: "", organization: "", credentialId: "" });
    onRefresh();
  }

  async function remove(id) {
    await profileApi.deleteCertification(id);
    onRefresh();
  }

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">Certifications</h2>
        {editable && (
          <button onClick={() => setIsAdding((v) => !v)} className="rounded-full p-1.5 hover:bg-ink/5">
            <Plus size={18} />
          </button>
        )}
      </div>

      {isAdding && (
        <div className="mt-3 flex flex-col gap-2 rounded-md border border-ink/10 p-3">
          <Input placeholder="Certification name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input placeholder="Issuing organization" value={form.organization} onChange={(e) => setForm({ ...form, organization: e.target.value })} />
          <Input placeholder="Credential ID (optional)" value={form.credentialId} onChange={(e) => setForm({ ...form, credentialId: e.target.value })} />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setIsAdding(false)}>Cancel</Button>
            <Button size="sm" onClick={submit}>Add</Button>
          </div>
        </div>
      )}

      {certifications.length === 0 ? (
        <p className="mt-3 text-sm text-ink/40">No certifications added yet.</p>
      ) : (
        <div className="mt-2">
          {certifications.map((cert) => (
            <div key={cert._id} className="flex justify-between gap-3 border-b border-ink/5 py-3 last:border-none">
              <div>
                <p className="font-semibold">{cert.name}</p>
                <p className="text-sm text-ink/70">{cert.organization}</p>
                {cert.credentialId && <p className="text-xs text-ink/50">Credential ID: {cert.credentialId}</p>}
              </div>
              {editable && (
                <button
                  onClick={() => remove(cert._id)}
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
