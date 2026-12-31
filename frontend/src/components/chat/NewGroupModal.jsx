import { useEffect, useState } from "react";
import { Search, X } from "lucide-react";
import Avatar from "../common/Avatar";
import Button from "../common/Button";
import Input from "../common/Input";
import Modal from "../common/Modal";
import { profileApi } from "../../api/profile";
import { chatApi } from "../../api/chat";

export default function NewGroupModal({ isOpen, onClose, onCreated }) {
  const [name, setName] = useState("");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [selected, setSelected] = useState([]); // [{_id, name, photoUrl}]
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const q = query.trim().toLowerCase();
    profileApi.getBonds().then((res) => setResults(res.data.filter((p) => p.name.toLowerCase().includes(q))));
  }, [isOpen, query]);

  function toggleSelect(person) {
    setSelected((prev) =>
      prev.some((p) => p._id === person._id) ? prev.filter((p) => p._id !== person._id) : [...prev, person]
    );
  }

  function reset() {
    setName("");
    setQuery("");
    setSelected([]);
  }

  function handleClose() {
    reset();
    onClose();
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim() || selected.length < 2) return;
    setSubmitting(true);
    try {
      const group = await chatApi.createGroup(
        name.trim(),
        selected.map((p) => p._id)
      );
      onCreated(group);
      handleClose();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="New group chat">
      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <Input label="Group name" value={name} onChange={(e) => setName(e.target.value)} required />

        {selected.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {selected.map((p) => (
              <span
                key={p._id}
                className="flex items-center gap-1.5 rounded-full bg-brand-50 py-1 pl-1 pr-2 text-xs font-medium text-brand-600"
              >
                <Avatar userId={p._id} src={p.photoUrl} name={p.name} size="sm" />
                {p.name}
                <button type="button" onClick={() => toggleSelect(p)} className="rounded-full hover:bg-brand-100">
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
        )}

        <div>
          <div className="flex items-center gap-2 clip-fold-sm border border-fold-line bg-fold-void px-4 py-2">
            <Search size={16} className="text-ink/40" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search your bonds"
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>

          <div className="mt-2 max-h-48 overflow-y-auto border border-ink/10">
            {results.length === 0 && <p className="p-3 text-sm text-ink/40">No matches.</p>}
            {results.map((person) => {
              const isSelected = selected.some((p) => p._id === person._id);
              return (
                <button
                  type="button"
                  key={person._id}
                  onClick={() => toggleSelect(person)}
                  className={`flex w-full items-center gap-2 px-3 py-2 text-left hover:bg-ink/[0.03] ${
                    isSelected ? "bg-brand-50" : ""
                  }`}
                >
                  <Avatar userId={person._id} src={person.photoUrl} name={person.name} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{person.name}</span>
                    <span className="block truncate text-xs text-ink/50">{person.headline}</span>
                  </span>
                  {isSelected && <span className="text-xs font-semibold text-brand-500">Added</span>}
                </button>
              );
            })}
          </div>
        </div>

        <p className="text-xs text-ink/40">Pick at least 2 people to start a group.</p>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={submitting || !name.trim() || selected.length < 2}>
            {submitting ? "Creating..." : "Create group"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
