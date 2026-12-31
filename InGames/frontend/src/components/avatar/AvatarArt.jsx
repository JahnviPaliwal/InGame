import { useMemo } from "react";
import { renderAvatarSvg } from "../../avatar/render";

// Draws an avatar config as inline SVG. Safe to inject: the renderer only
// emits markup built from whitelisted ids and validated #rrggbb colors.
export default function AvatarArt({ config, view = "profile", viewBox, expression, className = "", rounded = false }) {
  const svg = useMemo(() => renderAvatarSvg(config, { view, viewBox, expression }), [config, view, viewBox, expression]);
  return (
    <span
      className={`block [&>svg]:block [&>svg]:h-full [&>svg]:w-full ${rounded ? "overflow-hidden rounded-full" : ""} ${className}`}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
