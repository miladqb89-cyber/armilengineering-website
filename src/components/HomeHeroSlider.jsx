import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Pause, Play, ArrowUpRight } from 'lucide-react';
import './HomeHeroSlider.css';
import { servicePath, quotePath } from '../data/services';

export const homeServices = [
  { id: 'structural-steel-detailing', title: 'Structural Steel Detailing', image: 'structural.jpg', alt: 'Structural steel frame and cranes at a construction site', text: 'Clear shop and erection drawings, coordinated with the steel model and fabrication requirements.' },
  { id: 'misc-steel-detailing', title: 'Miscellaneous Steel Detailing', image: 'miscellaneous.jpg', alt: 'Industrial steel stairs, railings and elevated platforms', text: 'Careful detailing for stairs, railings, ladders and other miscellaneous steel assemblies.' },
  { id: 'project-management', title: 'Engineering Project Management', cardTitle: 'Project Management', image: 'management.jpg', alt: 'Project team reviewing construction plans together', text: 'Practical project coordination, document review and communication across the project team.' },
  { id: 'connection-design', title: 'Connection Design', image: 'connection.jpg', alt: 'Illustration of a bolted steel beam connection', text: 'Connection detailing and engineering coordination with attention to geometry, interfaces and buildability.' },
  { id: 'estimation-takeoffs', title: 'Estimation & Material Take-Offs', image: 'estimation.jpg', alt: 'Engineering drawings, measurement tools and a calculator', text: 'Organized material quantities and estimating support for informed bidding and project planning.' },
  { id: 'field-verification', title: 'Field Verification — DMV Area', image: 'field.webp', alt: 'Field technician using a laser measurement tool on site', text: 'On-site verification and field coordination support across Virginia, Maryland and Washington, DC.' },
];
const slides = [{ title: 'Engineering Precision. Delivered with Confidence.', image: 'architecture.jpg', text: 'Steel detailing, Tekla modeling and engineering coordination. From the first drawing to the realities of fabrication and construction.', id: null }, ...homeServices];

export default function HomeHeroSlider() {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(true);
  const [tabVisible, setTabVisible] = useState(!document.hidden);
  const [loaded, setLoaded] = useState(new Set([0]));
  const region = useRef(null);
  const touch = useRef(null);
  const running = !paused && !reduced && !hovered && visible && tabVisible;
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const change = () => { setReduced(media.matches); if (media.matches) setPaused(true); };
    const visibility = () => setTabVisible(!document.hidden);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: .15 });
    observer.observe(region.current);
    media.addEventListener('change', change);
    document.addEventListener('visibilitychange', visibility);
    return () => { observer.disconnect(); media.removeEventListener('change', change); document.removeEventListener('visibilitychange', visibility); };
  }, []);
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => setCurrent((index) => (index + 1) % slides.length), 7000);
    return () => clearTimeout(timer);
  }, [current, running]);
  useEffect(() => { setLoaded((previous) => new Set([...previous, current])); }, [current]);
  const select = (index) => { setPaused(true); setCurrent((index + slides.length) % slides.length); };
  const slide = slides[current];
  return (
    <section ref={region} className="home-cinema" aria-roledescription="carousel" aria-label="ArMiL capabilities" tabIndex={0}
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      onFocus={() => setPaused(true)}
      onKeyDown={(event) => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End', 'Escape'].includes(event.key)) return;
        event.preventDefault();
        if (event.key === 'Escape') setPaused(true);
        else select(event.key === 'Home' ? 0 : event.key === 'End' ? 6 : current + (event.key === 'ArrowRight' ? 1 : -1));
      }}
      onTouchStart={(event) => { const point = event.touches[0]; touch.current = { x: point.clientX, y: point.clientY }; setPaused(true); }}
      onTouchEnd={(event) => { if (!touch.current) return; const point = event.changedTouches[0]; const dx = point.clientX - touch.current.x; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(point.clientY - touch.current.y) * 1.5) select(current + (dx < 0 ? 1 : -1)); touch.current = null; }}>
      <div className="hc-images" aria-hidden="true">
        {slides.map((item, index) => (loaded.has(index) || current === index) && <img key={item.image} src={'./images/home-v2/' + item.image} alt="" fetchpriority={index === 0 ? 'high' : 'auto'} decoding="async" width="1800" height="1100" className={index === current ? 'is-active' : ''} />)}
      </div>
      <div className="hc-tint" />
      <div className="hc-inner">
        <div className="hc-topline"><span>ArMiL Engineering &amp; Detailing</span><span>VA / MD / DC</span></div>
        <div className="hc-content" role="group" aria-roledescription="slide" aria-label={(current + 1) + ' of 7'} aria-live={running ? 'off' : 'polite'} aria-atomic="true">
          <span className="hp-kicker">Precision in every connection</span>
          <h1>{slide.title}</h1><p>{slide.text}</p>
          <div className="hp-actions"><Link to={slide.id ? quotePath(slide.id === 'misc-steel-detailing' ? 'miscellaneous-steel-detailing' : slide.id) : '/quote'} className="hp-button hp-primary">Request a Quote <ArrowUpRight size={18} /></Link><Link to={slide.id ? servicePath(slide.id) : '/services'} className="hp-button hp-secondary">{slide.id ? 'Explore this service' : 'Explore our services'} <ArrowRight size={18} /></Link></div>
        </div>
        <div className="hc-controls">
          <div className="hc-counter" aria-hidden="true">0{current + 1}<span>/ 07</span></div>
          <div className="hc-dots" aria-label="Choose a slide">{slides.map((item, index) => <button key={item.title} type="button" aria-label={'Show slide ' + (index + 1) + ': ' + item.title} aria-current={index === current ? 'true' : undefined} onClick={() => select(index)}><span /></button>)}</div>
          <div className="hc-buttons"><button type="button" aria-label="Previous slide" onClick={() => select(current - 1)}><ArrowLeft size={20} /></button><button type="button" aria-label={paused || reduced ? 'Play slideshow' : 'Pause slideshow'} aria-pressed={paused || reduced} onClick={() => setPaused(!paused)} disabled={reduced} title={reduced ? 'Automatic motion disabled by reduced-motion preference' : undefined}>{paused || reduced ? <Play size={17} /> : <Pause size={17} />}</button><button type="button" aria-label="Next slide" onClick={() => select(current + 1)}><ArrowRight size={20} /></button></div>
        </div>
      </div>
    </section>
  );
}



