import { useState } from "react";

// Official store art, served by Steam, for games sold there.
const STEAM_IDS = {
  "pubg": 578080, "counter-strike-2": 730, "apex-legends": 1172470, "overwatch-2": 2357570,
  "dota-2": 570, "rocket-league": 252950, "elden-ring": 1245620, "rainbow-six-siege": 359550,
  "street-fighter-6": 1364780, "among-us": 945360,
};

const slugify = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// Order: your own file in public/game-logos/<slug>.png, then Steam art, then initials.
export default function GameLogo({ game, className = "" }) {
  const slug = slugify(game);
  const sources = [`/game-logos/${slug}.png`];
  if (STEAM_IDS[slug]) sources.push(`https://cdn.cloudflare.steamstatic.com/steam/apps/${STEAM_IDS[slug]}/header.jpg`);
  const [failed, setFailed] = useState(0);
  const initials = game.split(/[\s:.-]+/).filter(Boolean).map((w) => w[0]).join("").slice(0, 3);

  return (
    <span title={game} className={`flex shrink-0 items-center justify-center overflow-hidden bg-brand-100 text-xs font-bold uppercase text-soft ${className}`}>
      {failed < sources.length ? (
        <img key={sources[failed]} src={sources[failed]} alt={game} onError={() => setFailed((n) => n + 1)} className="h-full w-full object-cover" />
      ) : (
        <span aria-label={game}>{initials}</span>
      )}
    </span>
  );
}
