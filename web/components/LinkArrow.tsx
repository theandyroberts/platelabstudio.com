type Direction = "up-right" | "right" | "left";

/** Draw the arrow directly; iOS must not substitute an emoji glyph. */
export function LinkArrow({ direction = "up-right" }: { direction?: Direction }) {
  const path = direction === "right" ? "M4 12h16m-7-7 7 7-7 7"
    : direction === "left" ? "M20 12H4m7-7-7 7 7 7"
    : "M5 19 19 5M5 5h14v14";
  return <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none"
    stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"
    aria-hidden="true" focusable="false"
    style={{ display: "inline-block", verticalAlign: "-0.14em", flexShrink: 0 }}>
    <path d={path} />
  </svg>;
}
