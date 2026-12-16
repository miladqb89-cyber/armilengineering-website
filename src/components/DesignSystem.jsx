import { useLocation } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import "../design-system.css";

// Opt-in scope: legacy destinations and the shared header/footer keep their styles.
const backgrounds = {
  "/": "theme-steel-bridge.jpg",
  "/about": "theme-abstract-structure.jpg",
  "/services": "theme-construction-skyline.jpg",
  "/projects": "theme-steel-bridge.jpg",
  "/contact": "theme-washington-dc.jpg",
  "/quote": "theme-steel-connection.jpg",
};

export default function DesignSystem({ children }) {
  const { pathname } = useLocation();
  const background = backgrounds[pathname.replace(/\/$/, "") || "/"] || (pathname.startsWith('/services/') ? backgrounds['/services'] : pathname.startsWith('/projects/') ? backgrounds['/projects'] : null);
  if (!background) return children;

  return (
    <div
      className="v2-design"
      style={{ "--architecture-image": `url('./images/${background}')` }}
    >
      <a
        className="v2-skip-link"
        href="#v2-content"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById("v2-content")?.focus();
        }}
      >Skip to page content</a>
      <MotionConfig reducedMotion="user">
        <div id="v2-content" tabIndex={-1}>{children}</div>
      </MotionConfig>
    </div>
  );
}

// Shared primitives for subsequent approved page work. Existing cards/buttons
// receive the same styling through scoped compatibility selectors in the CSS.
export function Container({ children, className = "", ...props }) {
  return <div className={`v2-container ${className}`} {...props}>{children}</div>;
}

export function Surface({ as: Element = "section", children, className = "", ...props }) {
  return <Element className={`v2-surface ${className}`} {...props}>{children}</Element>;
}

export function Eyebrow({ children, className = "", ...props }) {
  return <span className={`v2-eyebrow ${className}`} {...props}>{children}</span>;
}
