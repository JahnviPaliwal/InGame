import Avatar from "../common/Avatar";

const SIZE_PX = 128; // matches Avatar's "xl" size (w-32 h-32)
const GRADIENT = "conic-gradient(from 0deg, #f9ce34, #ee2a7b, #6228d7, #1fd1f9, #f9ce34)";

export const AVATAR_FRAMES = [
  { value: "none", label: "None" },
  { value: "gold", label: "Gold" },
  { value: "gradient", label: "Gradient" },
  { value: "spin", label: "Spin" },
  { value: "pulse", label: "Pulse" },
];

export default function AvatarFrame({ frame, photoUrl, name }) {
  if (!frame || frame === "none") {
    return <Avatar src={photoUrl} name={name} size="xl" />;
  }

  if (frame === "pulse") {
    return (
      <div className="animate-glow-pulse rounded-full">
        <Avatar src={photoUrl} name={name} size="xl" />
      </div>
    );
  }

  // "gold", "gradient", and "spin" all use the same ring-behind-a-static-avatar
  // trick: an absolutely positioned background layer (solid gold, or a
  // rotating conic-gradient) sits behind a same-sized "paper" backing with
  // the avatar centered on top — only the ring itself rotates for "spin",
  // never the photo.
  const ringBackground = frame === "gold" ? "#d4af37" : GRADIENT;

  return (
    <div className="relative" style={{ width: SIZE_PX, height: SIZE_PX }}>
      <div
        className={`absolute inset-0 rounded-full ${frame === "spin" ? "animate-spin-slow" : ""}`}
        style={{ background: ringBackground }}
      />
      <div className="absolute inset-[4px] flex items-center justify-center rounded-full bg-paper">
        <div style={{ width: SIZE_PX - 16, height: SIZE_PX - 16 }} className="overflow-hidden rounded-full">
          <Avatar src={photoUrl} name={name} size="xl" className="h-full w-full" />
        </div>
      </div>
    </div>
  );
}
