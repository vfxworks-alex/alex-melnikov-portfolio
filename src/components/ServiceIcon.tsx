// Service icons: drawn on one 24px grid with a 1.5 stroke. Each icon has a single accent
// element, and on hover that icon plays the motion technique its service is known for
// (see .service-icon in styles.css).

export type ServiceIconName = "motion" | "3d" | "product" | "ui" | "film" | "direction";

function Glyph({ name }: { name: ServiceIconName }) {
  switch (name) {
    // Graph-editor ease curve: the curve redraws itself (trim path).
    case "motion":
      return (
        <>
          <path d="M4 19h5M20 5h-5" />
          <circle className="si-dot" cx="10" cy="19" r="1.35" />
          <circle className="si-dot" cx="14" cy="5" r="1.35" />
          <path className="si-accent si-draw" pathLength={1} d="M4 19C10 19 14 5 20 5" />
        </>
      );
    // Wireframe cube: the top face lifts off (extrude).
    case "3d":
      return (
        <>
          <path d="M5 7.5V16l7 4 7-4V7.5M5 7.5l7 4 7-4M12 11.5V20" />
          <path className="si-accent si-lift" d="M12 3.5l7 4-7 4-7-4z" />
        </>
      );
    // Product on a cylinder: a light band sweeps up and down the body.
    case "product":
      return (
        <>
          <ellipse cx="12" cy="6.5" rx="6.5" ry="2.5" />
          <path d="M5.5 6.5v11a6.5 2.5 0 0 0 13 0v-11" />
          <path className="si-accent si-sweep" d="M5.5 12a6.5 2.5 0 0 0 13 0" />
        </>
      );
    // Toggle: the knob slides across.
    case "ui":
      return (
        <>
          <rect x="2.75" y="7.25" width="18.5" height="9.5" rx="4.75" />
          <circle className="si-accent-fill si-knob" cx="7.75" cy="12" r="2.6" />
        </>
      );
    // Film frame: the sprockets advance one hole.
    case "film":
      return (
        <>
          <rect x="3" y="4" width="18" height="16" rx="2.5" />
          <path className="si-sprocket" d="M3 7.25h18M3 16.75h18" />
          <path className="si-accent-fill" d="M10.5 9.75v4.5l3.75-2.25z" />
        </>
      );
    // Viewfinder: the crop marks close in on the subject.
    case "direction":
      return (
        <>
          <path className="si-frame" d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" />
          <circle className="si-accent" cx="14" cy="10" r="2.5" />
        </>
      );
  }
}

export function ServiceIcon({ name }: { name: ServiceIconName }) {
  return (
    <span className="service-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" focusable="false">
        <Glyph name={name} />
      </svg>
    </span>
  );
}
