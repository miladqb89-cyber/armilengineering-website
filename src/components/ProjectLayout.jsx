import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Expand, Box } from 'lucide-react';
import FloatingChatBox from './FloatingChatBox';
import ImageLightbox from './ImageLightbox';
import { projectPath, projectQuotePath } from '../data/projects';
import '../pages/Projects.css';
const ModelViewer = lazy(() => import('./ModelViewer'));

export function ProjectShell({ children }) {
  const root = useRef(null);
  useEffect(() => {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.dataset.photoReady = 'true'; observer.unobserve(entry.target); } }), { rootMargin: '300px' });
    root.current.querySelectorAll('.pf-section').forEach(node => observer.observe(node));
    return () => observer.disconnect();
  }, []);
  return <div ref={root} className="pf-projects">{children}<FloatingChatBox /></div>;
}
export function ProjectButton({ to, children, secondary = false, ...props }) { return <Link to={to} className={'pf-button ' + (secondary ? 'pf-secondary' : 'pf-primary')} {...props}>{children}<ArrowUpRight size={17} aria-hidden="true" /></Link>; }
export function ProjectHeading({ label, title, children }) { return <div className="pf-heading"><span className="pf-label">{label}</span><h2>{title}</h2>{children && <p>{children}</p>}</div>; }
export function ProjectHero({ project, onOpenImage }) {
  return <section className={'pf-hero' + (project ? ' pf-project-hero' : '')}>
    <img className="pf-hero-bg" src="./images/home-v2/architecture.jpg" alt="" width="1800" height="1200" decoding="async" />
    <div className="pf-wrap">
      {project && <nav className="pf-breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link><span>/</span><Link to="/projects">Projects</Link><span>/</span><span aria-current="page">{project.title}</span></nav>}
      <div className={project ? 'pf-hero-grid' : ''}><div className="pf-panel pf-hero-copy"><span className="pf-label">ArMiL / {project ? project.category : 'Selected engineering portfolio'}</span><h1>{project ? project.title : 'The detail behind the finished vision.'}</h1><p>{project ? project.summary : 'Explore four projects through original engineering imagery, technical scope and coordinated detailing. From institutional steel to custom stairs, each project connects model information with the next step.'}</p>{project && <p className="pf-location">{project.location}</p>}<div className="pf-actions"><ProjectButton to={project ? projectQuotePath(project) : '/quote'}>Request a Quote</ProjectButton>{project ? <ProjectButton to="/projects" secondary>Back to All Projects</ProjectButton> : <ProjectButton to="/projects#portfolio" secondary>Explore Projects</ProjectButton>}</div></div>
      {project && <figure className={'pf-studio pf-hero-studio' + (project.slug === 'kite-stair' ? ' pf-portrait' : '')}><button type="button" onClick={onOpenImage} aria-label={'Open ' + project.title + ' full image'}><img src={'./images/' + project.image} alt={project.title + ' original engineering project presentation'} fetchpriority="high" decoding="async" /></button><figcaption>ArMiL / {project.title} · Original project image</figcaption></figure>}</div>
    </div>
  </section>;
}
export function PortfolioCard({ project, onOpenImage }) {
  return <article className="pf-card"><div className={'pf-card-studio pf-studio' + (project.slug === 'kite-stair' ? ' pf-portrait' : '')}><button type="button" onClick={() => onOpenImage(project)} aria-label={'Open ' + project.title + ' gallery'}><img src={'./images/' + project.image} alt={project.title + ' original engineering project presentation'} width="1000" height="750" loading="lazy" decoding="async" /><span className="pf-image-action"><Expand size={16} aria-hidden="true" /> View image</span></button></div><div className="pf-card-copy"><span className="pf-label">{project.category}</span><h2><Link to={projectPath(project.slug)}>{project.title}</Link></h2><p className="pf-location">{project.location}</p><p>{project.summary}</p><div className="pf-actions"><ProjectButton to={projectPath(project.slug)}>View Project</ProjectButton><ProjectButton to={projectQuotePath(project)} secondary>Request a Quote</ProjectButton>{project.model && <ProjectButton to={projectPath(project.slug) + '#model'} secondary>View 3D Model</ProjectButton>}</div></div></article>;
}
export function ProjectGallery({ project }) {
  const [open, setOpen] = useState(false), [index, setIndex] = useState(0);
  return <><div className="pf-gallery-grid">{project.images.map((image, i) => <figure className="pf-studio" key={image}><button type="button" onClick={() => { setIndex(i); setOpen(true); }} aria-label={'Open ' + project.title + ' gallery image'}><img src={'./images/' + image} alt={project.title + ' original project image'} width="1200" height="900" loading="lazy" decoding="async" /><span className="pf-image-action"><Expand size={17} aria-hidden="true" /> Open full image</span></button><figcaption>Original engineering image · Zoom to inspect the detail</figcaption></figure>)}</div><ImageLightbox open={open} images={project.images.map(image => './images/' + image)} currentIndex={index} title={project.title} onClose={() => setOpen(false)} onPrev={() => setIndex(value => (value + project.images.length - 1) % project.images.length)} onNext={() => setIndex(value => (value + 1) % project.images.length)} /></>;
}
class ModelModuleBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <div className="pv-fallback" role="alert">The interactive viewer could not open. The original image and gallery remain available.<button type="button" onClick={() => this.setState({ failed: false })}>Retry viewer</button></div> : this.props.children; }
}
export function ProjectModel({ project }) {
  const [requested, setRequested] = useState(false);
  if (!project.model) return null;
  return <div className="pf-model-block">{requested ? <><ModelModuleBoundary><Suspense fallback={<div className="pv-loading" role="status">Opening the interactive viewer…</div>}><ModelViewer modelPath={project.model} title={project.title} /></Suspense></ModelModuleBoundary><button type="button" className="pf-button pf-secondary pf-unload" onClick={() => setRequested(false)}>Close 3D viewer</button></> : <div className="pf-model-poster pf-panel"><img src={'./images/' + project.image} alt={project.title + ' model preview'} width="900" height="1200" loading="lazy" decoding="async" /><div><span className="pf-label">Featured interactive engineering model</span><h3>Explore Kite Stair in three dimensions.</h3><p>Rotate, pan and zoom the original engineering model. Choose standard camera views or fit the complete stair to the screen.</p><button type="button" className="pf-button pf-primary" onClick={() => setRequested(true)}><Box size={18} aria-hidden="true" /> Load 3D Model</button><p className="pf-small">The model loads when requested. The original project image remains available in the gallery.</p></div></div>}</div>;
}
