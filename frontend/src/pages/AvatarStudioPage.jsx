import { useDeferredValue, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import clsx from "clsx";
import { Download, Dices, RotateCcw, Save, Sparkles } from "lucide-react";
import AvatarArt from "../components/avatar/AvatarArt";
import Button from "../components/common/Button";
import Card from "../components/common/Card";
import { normalizeAvatar } from "../avatar/render";
import {
  DEFAULT_AVATAR, BUILDS, FACE_SHAPES, EYES, BROWS, NOSES, MOUTHS, HAIR, FACIAL_HAIR, GLASSES, HATS, EARRINGS, NECKWEAR, MARKS,
  OUTFITS, COSTUMES, COSTUME_COLORS, BACKGROUND_STYLES, SKIN_TONES, HAIR_COLORS, EYE_COLORS, CLOTH_COLORS, BG_COLORS, STICKERS,
} from "../avatar/options";
import { PRESETS, PROMPT_EXAMPLES, promptToAvatar, randomAvatar } from "../avatar/studio";
import { renderProfilePng, renderStickerSheet } from "../avatar/rasterize";
import { useOwnProfile } from "../context/OwnProfileContext";
import { profileApi } from "../api/profile";
import { uploadsApi } from "../api/uploads";

// Which part of the avatar each option's thumbnail zooms in on.
const CROP = {
  build: "10 150 220 132", faceShape: "56 30 128 160", hair: "20 -6 200 190", eyes: "72 82 96 54", brows: "72 74 96 40",
  nose: "86 94 68 60", mouth: "78 116 84 52", facialHair: "50 90 140 120", glasses: "62 82 116 52", hat: "20 -22 200 130",
  earrings: "36 84 168 80", neck: "56 150 128 100", marks: "60 70 120 90", outfit: "10 150 220 132", costume: "10 -6 220 210",
  preset: "10 -14 220 230",
};

function Thumb({ label, active, onClick, config, crop }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      className={clsx(
        "flex flex-col items-center gap-1 border p-1.5 text-[11px] leading-tight",
        active ? "border-brand-500 bg-brand-50" : "border-ink/10 hover:bg-ink/5"
      )}
    >
      <span className="block h-16 w-16 overflow-hidden bg-ink/[0.04]">
        <AvatarArt config={config} view="full" viewBox={crop} />
      </span>
      <span className="max-w-[4.75rem] truncate">{label}</span>
    </button>
  );
}

function Section({ title, hint, children }) {
  return (
    <div className="flex flex-col gap-2">
      <div>
        <h3 className="text-sm font-semibold">{title}</h3>
        {hint && <p className="text-xs text-ink/50">{hint}</p>}
      </div>
      {children}
    </div>
  );
}

function OptionGrid({ title, hint, options, field, config, onPick, crop, extra }) {
  return (
    <Section title={title} hint={hint}>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => (
          <Thumb
            key={opt.id}
            label={opt.label}
            active={config[field] === opt.id}
            onClick={() => onPick(field, opt.id)}
            config={{ ...config, [field]: opt.id, ...(extra ? extra(opt) : {}) }}
            crop={crop}
          />
        ))}
      </div>
    </Section>
  );
}

function ColorRow({ label, value, onChange, palette }) {
  return (
    <Section title={label}>
      <div className="flex flex-wrap items-center gap-1.5">
        {palette.map((c) => (
          <button
            key={c}
            type="button"
            title={c}
            onClick={() => onChange(c)}
            style={{ background: c }}
            className={clsx("h-7 w-7 rounded-full border border-ink/20", value === c && "ring-2 ring-brand-500 ring-offset-2 ring-offset-paper")}
          />
        ))}
        <label
          title="Pick any color"
          className="relative flex h-7 w-7 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-dashed border-ink/40 text-sm text-ink/50"
          style={!palette.includes(value) ? { background: value } : undefined}
        >
          {palette.includes(value) ? "+" : ""}
          <input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" />
        </label>
      </div>
    </Section>
  );
}

const TABS = [
  { id: "prompt", label: "✨ Prompts & looks" },
  { id: "body", label: "Body & skin" },
  { id: "face", label: "Face" },
  { id: "hair", label: "Hair" },
  { id: "eyes", label: "Eyes & brows" },
  { id: "mouth", label: "Nose & mouth" },
  { id: "extras", label: "Accessories" },
  { id: "outfit", label: "Outfit" },
  { id: "costume", label: "Costumes" },
  { id: "background", label: "Background" },
];

function downloadBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function AvatarStudioPage() {
  const { profile, refresh } = useOwnProfile();
  const [config, setConfig] = useState(() => normalizeAvatar(DEFAULT_AVATAR));
  const [initialised, setInitialised] = useState(false);
  const [tab, setTab] = useState("prompt");
  const [promptText, setPromptText] = useState("");
  const [applied, setApplied] = useState(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  // Start from the saved avatar once the profile has loaded.
  useEffect(() => {
    if (profile && !initialised) {
      if (profile.avatar) setConfig(normalizeAvatar(profile.avatar));
      setInitialised(true);
    }
  }, [profile, initialised]);

  // Keep typing/clicking snappy: thumbnails and the sticker pack render from a deferred copy.
  const deferred = useDeferredValue(config);

  const update = (patch) => {
    setSaved(false);
    setConfig((c) => ({ ...c, ...patch }));
  };
  const pick = (field, id) => update({ [field]: id });
  const toggleMark = (id) =>
    update({ marks: config.marks.includes(id) ? config.marks.filter((m) => m !== id) : [...config.marks, id].slice(0, 6) });

  function applyPrompt() {
    const result = promptToAvatar(promptText, config);
    setSaved(false);
    setConfig(normalizeAvatar(result.avatar));
    setApplied(result.applied);
  }

  async function save() {
    setBusy(true);
    setError("");
    setSaved(false);
    try {
      setStatus("Drawing your avatar and stickers…");
      const finalConfig = normalizeAvatar(config);
      const [pic, sheet] = await Promise.all([renderProfilePng(finalConfig, 512), renderStickerSheet(finalConfig, 256)]);
      setStatus("Uploading…");
      const [photoUrl, stickerSheet] = await Promise.all([
        uploadsApi.uploadImage(new File([pic], "avatar.png", { type: "image/png" })),
        uploadsApi.uploadImage(new File([sheet], "stickers.png", { type: "image/png" })),
      ]);
      setStatus("Saving to your profile…");
      await profileApi.update({ photoUrl, avatar: finalConfig, stickerSheet });
      await refresh();
      setSaved(true);
      setStatus("");
    } catch (err) {
      setError(err.message || "Couldn't save your avatar");
      setStatus("");
    } finally {
      setBusy(false);
    }
  }

  async function download(kind) {
    setError("");
    try {
      const finalConfig = normalizeAvatar(config);
      if (kind === "picture") downloadBlob(await renderProfilePng(finalConfig, 512), "my-avatar.png");
      else downloadBlob(await renderStickerSheet(finalConfig, 256), "my-stickers.png");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-white">Avatar studio</h1>
          <p className="text-sm text-ink/60">Design anyone you like — body, skin, face, hair, outfit, costume. Your avatar becomes your profile picture and a pack of 16 stickers.</p>
        </div>
        <Link to="/profile" className="text-sm font-medium text-brand-500 hover:underline">
          Back to profile
        </Link>
      </div>

      <div className="grid gap-4 lg:grid-cols-[340px_1fr]">
        {/* ---- preview + actions ---- */}
        <div className="flex flex-col gap-3 lg:sticky lg:top-20 lg:self-start">
          <Card className="p-4">
            <div className="mx-auto aspect-square w-full max-w-[300px] overflow-hidden">
              <AvatarArt config={config} view="profile" />
            </div>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              <Button size="sm" variant="outline" onClick={() => update(randomAvatar())}>
                <Dices size={14} /> Randomize
              </Button>
              <Button size="sm" variant="ghost" onClick={() => update(normalizeAvatar(DEFAULT_AVATAR))}>
                <RotateCcw size={14} /> Reset
              </Button>
            </div>
            <Button className="mt-3 w-full" onClick={save} disabled={busy}>
              <Save size={16} /> {busy ? "Saving…" : "Use as my profile picture"}
            </Button>
            {status && <p className="mt-2 text-center text-xs text-ink/50">{status}</p>}
            {error && <p className="mt-2 text-center text-xs text-red-400">{error}</p>}
            {saved && (
              <p className="mt-2 bg-fold-jade/10 p-2 text-center text-xs text-fold-jade">
                Saved! This is now your profile picture, and your stickers are ready in chats and comments.
              </p>
            )}
            <div className="mt-2 flex justify-center gap-3 text-xs text-ink/50">
              <button className="inline-flex items-center gap-1 hover:text-ink" onClick={() => download("picture")}>
                <Download size={12} /> Picture
              </button>
              <button className="inline-flex items-center gap-1 hover:text-ink" onClick={() => download("stickers")}>
                <Download size={12} /> Sticker sheet
              </button>
            </div>
          </Card>

          <Card className="p-4">
            <h2 className="mb-2 text-sm font-semibold">Your sticker pack</h2>
            <div className="grid grid-cols-4 gap-1.5">
              {STICKERS.map((s) => (
                <div key={s.id} title={s.label} className="aspect-square overflow-hidden">
                  <AvatarArt config={deferred} view="sticker" expression={s.id} />
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* ---- controls ---- */}
        <Card className="min-w-0 p-4">
          <div className="-mx-1 mb-4 flex gap-1 overflow-x-auto border-b border-fold-line px-1">
            {TABS.map((t) => (
              <button
                key={t.id}
                data-active={tab === t.id}
                onClick={() => setTab(t.id)}
                className="fold-tab shrink-0 px-3 py-2 font-display text-sm font-bold uppercase tracking-wider"
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-6">
            {tab === "prompt" && (
              <>
                <Section title="Describe your avatar" hint="Type what you want and we'll set the matching options (it understands hair, colors, outfits, costumes, glasses, hats, beards and more).">
                  <textarea
                    value={promptText}
                    onChange={(e) => setPromptText(e.target.value)}
                    rows={3}
                    maxLength={300}
                    placeholder="e.g. tall athletic woman with long pink hair, green eyes, freckles and sunglasses"
                    className="w-full border border-ink/20 px-3 py-2 text-sm outline-none focus:border-brand-500"
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <Button size="sm" onClick={applyPrompt} disabled={!promptText.trim()}>
                      <Sparkles size={14} /> Apply
                    </Button>
                    {PROMPT_EXAMPLES.map((ex) => (
                      <button key={ex} onClick={() => setPromptText(ex)} className="pad-btn border border-fold-line bg-fold-void px-2.5 py-1 text-xs text-ink/60 hover:bg-ink/5">
                        {ex}
                      </button>
                    ))}
                  </div>
                  {applied && (
                    <p className="text-xs text-ink/60">
                      {applied.length > 0 ? `Applied: ${applied.join(", ")}.` : "I didn't recognise anything in that — try words like “long pink hair”, “viking”, “round glasses”."}
                    </p>
                  )}
                </Section>

                <Section title="One-click looks" hint="Applied on top of your face and skin, so it still looks like you.">
                  <div className="flex flex-wrap gap-2">
                    {PRESETS.map((p) => (
                      <Thumb
                        key={p.id}
                        label={p.label}
                        active={false}
                        onClick={() => {
                          setPromptText(p.prompt);
                          update(p.patch);
                          setApplied(null);
                        }}
                        config={normalizeAvatar({ ...deferred, ...p.patch })}
                        crop={CROP.preset}
                      />
                    ))}
                  </div>
                </Section>
              </>
            )}

            {tab === "body" && (
              <>
                <OptionGrid title="Body build" options={BUILDS} field="build" config={deferred} onPick={pick} crop={CROP.build} />
                <ColorRow label="Skin tone" value={config.skin} onChange={(c) => update({ skin: c })} palette={SKIN_TONES} />
              </>
            )}

            {tab === "face" && (
              <>
                <OptionGrid title="Face shape" options={FACE_SHAPES} field="faceShape" config={deferred} onPick={pick} crop={CROP.faceShape} />
                <Section title="Face marks" hint="Pick up to 6.">
                  <div className="flex flex-wrap gap-2">
                    {MARKS.map((m) => (
                      <Thumb key={m.id} label={m.label} active={config.marks.includes(m.id)} onClick={() => toggleMark(m.id)} config={{ ...deferred, marks: [m.id] }} crop={CROP.marks} />
                    ))}
                  </div>
                </Section>
                <OptionGrid title="Earrings" options={EARRINGS} field="earrings" config={deferred} onPick={pick} crop={CROP.earrings} />
              </>
            )}

            {tab === "hair" && (
              <>
                <OptionGrid title="Hair style" options={HAIR} field="hair" config={deferred} onPick={pick} crop={CROP.hair} />
                <ColorRow label="Hair color" value={config.hairColor} onChange={(c) => update({ hairColor: c })} palette={HAIR_COLORS} />
                <OptionGrid title="Facial hair" hint="Uses the hair color." options={FACIAL_HAIR} field="facialHair" config={deferred} onPick={pick} crop={CROP.facialHair} />
              </>
            )}

            {tab === "eyes" && (
              <>
                <OptionGrid title="Eye style" options={EYES} field="eyes" config={deferred} onPick={pick} crop={CROP.eyes} />
                <ColorRow label="Eye color" value={config.eyeColor} onChange={(c) => update({ eyeColor: c })} palette={EYE_COLORS} />
                <OptionGrid title="Eyebrows" options={BROWS} field="brows" config={deferred} onPick={pick} crop={CROP.brows} />
              </>
            )}

            {tab === "mouth" && (
              <>
                <OptionGrid title="Nose" options={NOSES} field="nose" config={deferred} onPick={pick} crop={CROP.nose} />
                <OptionGrid title="Mouth" hint="Your everyday expression — stickers change it automatically." options={MOUTHS} field="mouth" config={deferred} onPick={pick} crop={CROP.mouth} />
              </>
            )}

            {tab === "extras" && (
              <>
                <OptionGrid title="Glasses" options={GLASSES} field="glasses" config={deferred} onPick={pick} crop={CROP.glasses} />
                <ColorRow label="Glasses color" value={config.glassesColor} onChange={(c) => update({ glassesColor: c })} palette={["#222a38", "#0f0c0a", "#c9c9cf", "#f4c542", "#e8553d", "#2f6fe0", "#e0509b", "#2fb36a"]} />
                <OptionGrid title="Headwear" hint={config.costume !== "none" ? "Your costume brings its own headwear — pick “No costume” to use these." : undefined} options={HATS} field="hat" config={deferred} onPick={pick} crop={CROP.hat} />
                <ColorRow label="Headwear color" value={config.hatColor} onChange={(c) => update({ hatColor: c })} palette={CLOTH_COLORS} />
                <OptionGrid title="Neckwear" options={NECKWEAR} field="neck" config={deferred} onPick={pick} crop={CROP.neck} />
              </>
            )}

            {tab === "outfit" && (
              <>
                {config.costume !== "none" && (
                  <p className="bg-fold-orange/10 p-2 text-xs text-fold-orange">
                    A costume is on, so it replaces your outfit.{" "}
                    <button className="font-semibold underline" onClick={() => update({ costume: "none" })}>
                      Take the costume off
                    </button>
                  </p>
                )}
                <OptionGrid title="Outfit" options={OUTFITS} field="outfit" config={{ ...deferred, costume: "none" }} onPick={(f, id) => update({ outfit: id, costume: "none" })} crop={CROP.outfit} extra={() => ({ costume: "none" })} />
                <ColorRow label="Outfit color" value={config.outfitColor} onChange={(c) => update({ outfitColor: c })} palette={CLOTH_COLORS} />
                <ColorRow label="Accent color" value={config.accentColor} onChange={(c) => update({ accentColor: c })} palette={CLOTH_COLORS} />
              </>
            )}

            {tab === "costume" && (
              <>
                <OptionGrid
                  title="Costume"
                  hint="Full outfits with their own headwear and details."
                  options={COSTUMES}
                  field="costume"
                  config={deferred}
                  onPick={(f, id) => update({ costume: id, ...(COSTUME_COLORS[id] || {}) })}
                  crop={CROP.costume}
                  extra={(opt) => COSTUME_COLORS[opt.id] || {}}
                />
                <ColorRow label="Main color" value={config.outfitColor} onChange={(c) => update({ outfitColor: c })} palette={CLOTH_COLORS} />
                <ColorRow label="Accent color" value={config.accentColor} onChange={(c) => update({ accentColor: c })} palette={CLOTH_COLORS} />
              </>
            )}

            {tab === "background" && (
              <>
                <OptionGrid title="Background style" options={BACKGROUND_STYLES} field="backgroundStyle" config={deferred} onPick={pick} crop="-7 -14 254 254" />
                <ColorRow label="Background color" value={config.background} onChange={(c) => update({ background: c })} palette={BG_COLORS} />
              </>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
