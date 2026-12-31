import clsx from "clsx";

const ACCENTS = {
  cyan: "card-cyan", // focused / active section
  violet: "card-violet", // tournaments, progression
  orange: "card-orange", // live, high attention
  jade: "card-jade", // available / ready
};

/**
 * Faceted "origami" panel. `accent` adds a neon frame, `hover` lights the
 * border on hover, and `clip={false}` keeps the look but lets popovers inside
 * extend past the card edge (clip-path would cut them off).
 */
export default function Card({ className, accent, hover = false, clip = true, children, ...props }) {
  return (
    <div className={clsx("card", !clip && "card-open", accent && ACCENTS[accent], hover && "card-hover", className)} {...props}>
      {children}
    </div>
  );
}
