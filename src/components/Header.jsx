import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { NavLink, useLocation, useNavigationType } from "react-router-dom";
import { Menu, X, ChevronDown, ArrowUpRight, LockKeyhole } from "lucide-react";
import "./Header.css";
import { servicePath } from "../data/services";

const groups = {
  services: { label: "Services", path: "/services", links: [
    ["Project Management", "project-management"],
    ["Structural Steel Detailing", "structural-steel-detailing"],
    ["Miscellaneous Steel Detailing", "misc-steel-detailing"],
    ["Connection Design", "connection-design"],
    ["Estimation & Material Take-Offs", "estimation-takeoffs"],
    ["Field Verification — DMV Area", "field-verification"],
  ] },
  tools: { label: "Tools", path: "/tools", links: [
    ["All Tools", "all-tools"], ["Steel Weight Calculator", null, "/tools/steel-weight"],
    ["Plate Weight Calculator", "plate-weight-calculator"], ["Weld Size Calculator", "weld-size-calculator"],
    ["Bolt Weight Calculator", "bolt-weight-calculator"], ["HSS / Pipe Reference", "hss-pipe-reference"],
    ["Beam Size Lookup", "beam-size-lookup"],
  ] },
  store: { label: "Store", path: "/store", links: [
    ["All Products", "all-products"], ["Custom Components", "custom-components"],
    ["Tekla Macros", "tekla-macros"], ["Report Templates", "report-templates"],
    ["Drawing Styles", "drawing-styles"], ["Numbering Rules", "numbering-rules"], ["Environment Packs", "environment-packs"],
  ] },
  resources: { label: "Resources", path: "/resources", links: [
    ["Steel Detailing Basics", "steel-detailing-basics"], ["Shop vs Erection Drawings", "shop-vs-erection"],
    ["Miscellaneous Steel", "misc-steel"], ["Field Verification", "field-verification"],
    ["Material Take-Offs", "takeoffs"], ["Connection Design Basics", "connection-design-basics"],
  ] },
};

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [expanded, setExpanded] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const header = useRef(null);
  const toggle = useRef(null);
  const triggers = useRef({});
  const positions = useRef(new Map());
  const location = useLocation();
  const navigationType = useNavigationType();
  const close = () => { setExpanded(null); setMobileOpen(false); };

  useEffect(() => {
    let frame;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        setScrolled(window.scrollY > 24);
        positions.current.set(location.key, window.scrollY);
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", update); };
  }, [location.key]);

  // Router fragments preserve section destinations in browser history.
  useLayoutEffect(() => {
    close();
    let frame;
    let cancelled = false;
    let settling;
    let attempts = 0;
    const move = () => {
      const id = location.hash ? decodeURIComponent(location.hash.slice(1)) : "";
      const target = id && document.getElementById(id);
      if (id && !target && attempts++ < 20) { frame = requestAnimationFrame(move); return; }
      if (target) {
        const align = () => {
          if (cancelled) return;
          const top = target.getBoundingClientRect().top + window.scrollY - (header.current?.offsetHeight || 88) - 20;
          const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          window.scrollTo({ top: Math.max(0, top), behavior: reduced || navigationType === "POP" ? "instant" : "smooth" });
          target.setAttribute("tabindex", "-1");
          target.focus({ preventScroll: true });
        };
        // Fonts and images above the destination can change its position when
        // navigating between pages. Align once that layout is ready.
        const ready = Array.from(document.images)
          .filter((image) => !image.complete && Boolean(image.compareDocumentPosition(target) & Node.DOCUMENT_POSITION_FOLLOWING))
          .map((image) => new Promise((resolve) => {
            image.addEventListener("load", resolve, { once: true });
            image.addEventListener("error", resolve, { once: true });
          }));
        if (document.fonts) ready.push(document.fonts.ready);
        Promise.race([
          Promise.all(ready),
          new Promise((resolve) => { settling = setTimeout(resolve, 1500); }),
        ]).then(() => { if (!cancelled) frame = requestAnimationFrame(align); });
      } else {
        window.scrollTo({ top: navigationType === "POP" ? (positions.current.get(location.key) || 0) : 0, behavior: "instant" });
      }
    };
    frame = requestAnimationFrame(move);
    return () => { cancelled = true; clearTimeout(settling); cancelAnimationFrame(frame); };
  }, [location.key, location.hash, navigationType]);

  useEffect(() => {
    const outside = (event) => { if (!header.current?.contains(event.target)) close(); };
    const media = window.matchMedia("(min-width: 1200px)");
    const resized = () => {
      if (header.current?.contains(document.activeElement) && !media.matches) toggle.current?.focus();
      close();
    };
    document.addEventListener("pointerdown", outside);
    media.addEventListener("change", resized);
    return () => { document.removeEventListener("pointerdown", outside); media.removeEventListener("change", resized); };
  }, []);

  function focusLink(key, last = false) {
    setExpanded(key);
    requestAnimationFrame(() => {
      const links = header.current?.querySelectorAll("#am-panel-" + key + " a");
      links?.[last ? links.length - 1 : 0]?.focus();
    });
  }
  function onKeyDown(event) {
    if (event.key !== "Escape") return;
    if (expanded) { const trigger = triggers.current[expanded]; setExpanded(null); trigger?.focus(); }
    else if (mobileOpen) { setMobileOpen(false); toggle.current?.focus(); }
    event.preventDefault();
  }
  function group(key) {
    const item = groups[key];
    const isExpanded = expanded === key;
    return (
      <div className="am-group" key={key} id={"am-group-" + key}
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse" && window.matchMedia("(min-width: 1200px)").matches) setExpanded(key);
        }}
        onPointerLeave={(event) => {
          if (window.matchMedia("(min-width: 1200px)").matches && !event.currentTarget.contains(document.activeElement))
            setExpanded((current) => current === key ? null : current);
        }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setExpanded((current) => current === key ? null : current);
        }}
      >
        <div className="am-group-row">
          <NavLink to={item.path} className="am-link" onClick={close}>{item.label}</NavLink>
          <button ref={(node) => { triggers.current[key] = node; }}
            type="button" className="am-disclosure" aria-label={"Show " + item.label + " links"}
            aria-expanded={isExpanded} aria-controls={"am-panel-" + key}
            onClick={() => setExpanded(isExpanded ? null : key)}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                event.preventDefault(); focusLink(key, event.key === "ArrowUp");
              }
            }}
          ><ChevronDown size={14} aria-hidden="true" /></button>
        </div>
        <div id={"am-panel-" + key} className="am-dropdown" hidden={!isExpanded}
          onKeyDown={(event) => {
            const links = Array.from(event.currentTarget.querySelectorAll("a"));
            const index = links.indexOf(document.activeElement);
            let next;
            if (event.key === "ArrowDown") next = (index + 1) % links.length;
            if (event.key === "ArrowUp") next = (index - 1 + links.length) % links.length;
            if (event.key === "Home") next = 0;
            if (event.key === "End") next = links.length - 1;
            if (next !== undefined) { event.preventDefault(); links[next]?.focus(); }
          }}
        >
          <div className="am-dropdown-label">{key === "services" ? "Engineering services" : item.label}</div>
          {item.links.map(([label, id, path]) => (
            <NavLink key={label} to={key === "services" ? servicePath(id) : path || item.path + "#" + id} onClick={close} className="am-sub-link">
              <span>{label}</span><ArrowUpRight size={14} aria-hidden="true" />
            </NavLink>
          ))}
        </div>
      </div>
    );
  }
  return (
    <>
      <div className="am-header-space" aria-hidden="true" />
      <header ref={header} className={"am-header" + (scrolled ? " am-scrolled" : "")}
        data-menu-open={mobileOpen || expanded !== null} onKeyDown={onKeyDown}
        onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) close(); }}
      >
        <div className="am-header-inner">
          <NavLink to="/" className="am-brand" aria-label="ArMiL Engineering and Detailing — Home" onClick={close}>
            <img src="./images/hero-logo.jpg" width="52" height="52" alt="ArMiL logo" />
            <span className="am-wordmark"><strong>ArMiL</strong><span>Engineering &amp; Detailing LLC</span></span>
          </NavLink>
          <button ref={toggle} className="am-mobile-toggle" type="button"
            aria-label={mobileOpen ? "Close navigation" : "Open navigation"} aria-controls="am-navigation"
            aria-expanded={mobileOpen} onClick={() => { setMobileOpen(!mobileOpen); setExpanded(null); }}
          >{mobileOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}</button>
          <nav id="am-navigation" aria-label="Main navigation" className={"am-navigation" + (mobileOpen ? " am-mobile-open" : "")}>
            <div className="am-nav-links">
              <NavLink to="/" end className="am-link" onClick={close}>Home</NavLink>
              <NavLink to="/about" className="am-link" onClick={close}>About</NavLink>
              {group("services")}
              <NavLink to="/projects" className="am-link" onClick={close}>Projects</NavLink>
              {group("tools")}{group("store")}{group("resources")}
              <NavLink to="/contact" className="am-link" onClick={close}>Contact</NavLink>
              <NavLink to="/quote" className="am-link am-mobile-quote" onClick={close}>Quote</NavLink>
            </div>
            <div className="am-nav-actions">
              <span className="am-portal" aria-label="Client Portal — coming soon">
                <LockKeyhole size={13} aria-hidden="true" /><span>Client Portal<small>Coming soon</small></span>
              </span>
              <NavLink to="/quote" className="am-quote" onClick={close}>Request a Quote <ArrowUpRight size={15} aria-hidden="true" /></NavLink>
            </div>
          </nav>
        </div>
      </header>
    </>
  );
}
