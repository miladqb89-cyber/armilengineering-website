import { Link } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ArrowLeft, ArrowRight, ClipboardList, Building2, Layers3, GitPullRequestArrow, Calculator, MapPin } from 'lucide-react';
import { imageDescriptions } from '../data/services';
import '../pages/Services.css';
export const serviceIcons = { ClipboardList, Building2, Layers3, GitPullRequestArrow, Calculator, MapPin };
export function ServiceShell({ children }) {
  const page = useRef(null);
  useEffect(() => {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.dataset.photoReady = 'true'; observer.unobserve(entry.target); }
    }), { rootMargin: '300px' });
    page.current.querySelectorAll('.sv-section').forEach(section => observer.observe(section));
    return () => observer.disconnect();
  }, []);
  return <div className="sv-services" ref={page}>{children}</div>;
}
export function ServiceButton({ to, children, secondary = false }) {
  return <Link to={to} className={'sv-button ' + (secondary ? 'sv-secondary' : 'sv-primary')}>{children}<ArrowUpRight size={17} aria-hidden="true" /></Link>;
}
export function ServiceHeading({ label, title, children }) { return <div className="sv-heading"><span className="sv-label">{label}</span><h2>{title}</h2>{children && <p>{children}</p>}</div>; }
export function ServiceHero({ title, introduction, image, alt, children, breadcrumb }) {
  return <section className="sv-hero"><img className="sv-hero-image" src={'./images/home-v2/' + image} alt={alt} width="1800" height="1200" fetchpriority="high" decoding="async" /><div className="sv-hero-overlay" /><div className="sv-wrap">{breadcrumb && <nav aria-label="Breadcrumb" className="sv-breadcrumb"><Link to="/">Home</Link><span aria-hidden="true">/</span><Link to="/services">Services</Link><span aria-hidden="true">/</span><span aria-current="page">{title}</span></nav>}<div className="sv-panel sv-hero-panel"><span className="sv-label">ArMiL / Engineering &amp; Detailing</span><h1>{title}</h1><p>{introduction}</p><div className="sv-actions">{children}</div></div></div></section>;
}
export function ServiceGallery({ service }) {
  const [active, setActive] = useState(0);
  return <div className="sv-gallery" role="region" tabIndex={0} aria-label={service.title + ' illustrative gallery'} onKeyDown={(e) => {
    if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
    e.preventDefault();
    setActive(index => e.key === 'Home' ? 0 : e.key === 'End' ? service.gallery.length - 1 : (index + (e.key === 'ArrowRight' ? 1 : -1) + service.gallery.length) % service.gallery.length);
  }}>
    <figure className="sv-gallery-main"><img src={'./images/home-v2/' + service.gallery[active]} alt={imageDescriptions[service.gallery[active]]} loading="lazy" decoding="async" width="1800" height="1200" /><figcaption aria-live="polite">Illustrative imagery — {active + 1} of {service.gallery.length}. {imageDescriptions[service.gallery[active]]}. Not presented as a completed ArMiL project.</figcaption></figure>
    <div className="sv-gallery-controls"><button type="button" aria-label="Previous gallery image" onClick={() => setActive((active + service.gallery.length - 1) % service.gallery.length)}><ArrowLeft size={18} aria-hidden="true" /></button>{service.gallery.map((photo,i) => <button type="button" key={photo} aria-label={'Show gallery image ' + (i + 1)} aria-pressed={i === active} onClick={() => setActive(i)}>{i + 1}</button>)}<button type="button" aria-label="Next gallery image" onClick={() => setActive((active + 1) % service.gallery.length)}><ArrowRight size={18} aria-hidden="true" /></button></div>
  </div>;
}
export function ServiceList({ items }) { return <ul className="sv-list">{items.map(text => <li key={text}>{text}</li>)}</ul>; }

