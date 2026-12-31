import { useState } from "react";
import Card from "../common/Card";
import Button from "../common/Button";
import { loadAccent, saveAccent } from "../../utils/accent";

const PRESETS = [
  { name: "Ocean", from: "#2563eb", to: "#0891b2" },
  { name: "Sunset", from: "#ea580c", to: "#db2777" },
  { name: "Toxic", from: "#15803d", to: "#65a30d" },
  { name: "Crimson", from: "#dc2626", to: "#9333ea" },
];

export default function AccentPicker() {
  const [accent, setAccent] = useState(loadAccent);
  const from = accent?.from || "#8b5cf6";
  const to = accent?.to || "#6d4cd6";

  function choose(next) {
    setAccent(next);
    saveAccent(next);
  }

  return (
    <Card className="p-6">
      <h2 className="font-semibold">Colour</h2>
      <p className="mt-1 text-xs text-ink/50">Changes the accent and gradient only. Background and text stay the same.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button type="button" size="sm" variant="ghost" onClick={() => choose(null)}>Default violet</Button>
        {PRESETS.map((p) => (
          <button key={p.name} type="button" className="pad-btn text-xs font-bold text-white"
            style={{ backgroundImage: `linear-gradient(135deg, ${p.from}, ${p.to})` }}
            onClick={() => choose({ from: p.from, to: p.to })}>
            {p.name}
          </button>
        ))}
        <button type="button" className="pad-btn text-xs font-bold text-white"
          style={{ backgroundImage: "linear-gradient(90deg,#dc2626,#ea580c,#ca8a04,#16a34a,#2563eb,#7c3aed)" }}
          onClick={() => choose({ rainbow: true })}>
          Rainbow
        </button>
      </div>
      <div className="mt-4 flex flex-wrap gap-6 text-sm">
        <label className="flex items-center gap-2">
          Gradient start
          <input type="color" value={from} onChange={(e) => choose({ from: e.target.value, to })} />
        </label>
        <label className="flex items-center gap-2">
          Gradient end
          <input type="color" value={to} onChange={(e) => choose({ from, to: e.target.value })} />
        </label>
      </div>
    </Card>
  );
}
