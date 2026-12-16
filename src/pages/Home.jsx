import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Boxes, Ruler, Layers3, FileCheck2, MessagesSquare, ShieldCheck, LockKeyhole, RotateCcw } from 'lucide-react';
import HomeHeroSlider, { homeServices } from '../components/HomeHeroSlider';
import FloatingChatBox from '../components/FloatingChatBox';
import './Home.css';
import { servicePath } from '../data/services';
import { projectPath } from '../data/projects';
const HomepageModel = lazy(() => import('../components/HomepageModel'));
const projects = [
  ['Durga Temple, Virginia', 'Institutional steel', 'project-durga-temple.jpg', 'Structural steel detailing and coordination support', 'durga-temple'],
  ['Kite Stair, Maryland', 'Custom stair system', 'project-kite-stair.jpg', 'Custom stair detailing and connection coordination', 'kite-stair'],
  ['Private Residence, Virginia', 'Residential steel', 'project-private-house.jpg', 'Residential structural steel detailing and support', 'private-residence'],
  ['YMCA Fence, Virginia', 'Community facility', 'project-ymca-fence.jpg', 'Structural and fencing detailing support', 'ymca-fence'],
];
const strengths = [
  [Ruler, 'Engineering precision', 'Technical accuracy and clear details at every stage of the drawing and modeling workflow.'],
  [Layers3, 'Buildability', 'Attention to real geometry, practical interfaces and fabrication requirements.'],
  [Boxes, 'Reliable coordination', 'Connected models, drawings and revisions that support project decisions.'],
  [MessagesSquare, 'Professional communication', 'Clear questions, organized updates and dependable project follow-through.'],
  [FileCheck2, 'Technical documentation', 'Shop drawings, erection drawings and material information prepared with clarity.'],
  [ShieldCheck, 'Fabrication & construction support', 'Practical coordination from the detailing desk to project and field teams.'],
];
function Button({ to = '/quote', children = 'Request a Quote', secondary = false }) { return <Link to={to.includes('#') ? { pathname: to.split('#')[0], hash: '#' + to.split('#')[1] } : to} className={'hp-button ' + (secondary ? 'hp-secondary' : 'hp-primary')}>{children}<ArrowUpRight size={18} aria-hidden="true" /></Link>; }
function Heading({ number, label, title, children }) { return <div className="hp-heading"><span className="hp-kicker">{number} / {label}</span><h2>{title}</h2>{children && <p>{children}</p>}</div>; }
class ModelBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <div className="hp-model-fallback" role="status">The interactive model could not load in this browser. The original project image and project page remain available.<Button to="/projects" secondary>View projects</Button></div> : this.props.children; }
}
export default function Home() {
  const [modelOpen, setModelOpen] = useState(false);
  const home = useRef(null);
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.dataset.photoReady = 'true'; observer.unobserve(entry.target); }
    }), { rootMargin: '400px' });
    home.current.querySelectorAll('.hp-section').forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);
  return <div className="hp-home" ref={home}>
    <HomeHeroSlider />
    <div className="hp-coverage"><span>Structural + miscellaneous steel</span><span>Tekla Structures</span><span>Virginia · Maryland · Washington, DC</span></div>
    <section className="hp-section hp-intro" aria-labelledby="hp-intro-title">
      <div className="hp-wrap hp-split">
        <div className="hp-panel"><span className="hp-kicker">01 / The ArMiL approach</span><h2 id="hp-intro-title">Precision in the model.<br />Confidence in the field.</h2><p>ArMiL Engineering &amp; Detailing brings technical expertise to structural and miscellaneous steel detailing, Tekla Structures modeling and engineering coordination.</p><p>We help connect design intent with fabrication and construction needs through clear technical documentation, practical coordination and responsive project support.</p><div className="hp-actions"><Button to="/about" secondary>Discover ArMiL</Button></div></div>
        <figure className="hp-visual"><img src="./images/home-v2/architecture.jpg" alt="Close view of the intricate steel members of an architectural bridge" loading="lazy" decoding="async" width="1800" height="1200" /><figcaption>Details that connect the bigger picture.<span>Serving VA / MD / DC</span></figcaption></figure>
      </div>
    </section>
    <section className="hp-section hp-services" aria-label="Engineering services"><div className="hp-wrap">
      <Heading number="02" label="Engineering services" title="Six disciplines. One coordinated approach.">Focused detailing and project support for the demands of steel construction.</Heading>
      <div className="hp-service-grid">{[homeServices[2], homeServices[0], homeServices[1], ...homeServices.slice(3)].map((service, index) => <Link key={service.id} className="hp-service-card" to={servicePath(service.id)}>
        <div className="hp-service-photo"><img src={'./images/home-v2/' + service.image} alt={service.alt} width="720" height="480" loading="lazy" decoding="async" /><span className="hp-card-index">0{index + 1}</span></div>
        <div className="hp-card-body"><h3>{service.cardTitle || service.title}</h3><p>{service.text}</p><span className="hp-card-link">Explore service <ArrowUpRight size={18} /></span></div>
      </Link>)}</div>
    </div></section>
    <section className="hp-section hp-technology" aria-label="Engineering technology"><div className="hp-wrap hp-split">
      <div className="hp-panel"><Heading number="03" label="Engineering technology" title="Model with purpose. Document with clarity.">Tekla Structures supports our structural steel modeling and detailing workflow, bringing geometry, documentation and material information together.</Heading><ul className="hp-capabilities">{['Structural steel modeling', 'Engineering coordination', 'Fabrication documentation', 'Material take-offs'].map((text) => <li key={text}><FileCheck2 size={18} aria-hidden="true" />{text}</li>)}</ul><Button to="/services/structural-steel-detailing" secondary>Explore our workflow</Button></div>
      <figure className="hp-visual hp-model-image"><img src="./images/project-kite-stair.jpg" alt="Original ArMiL Kite Stair engineering model showing stairs, railings and steel framing" width="1200" height="1000" loading="lazy" decoding="async" /><figcaption>Tekla Structures / Kite Stair<span>Original ArMiL project model</span></figcaption></figure>
    </div></section>
    <section className="hp-section hp-projects" aria-label="Featured projects"><div className="hp-wrap">
      <div className="hp-section-row"><Heading number="04" label="Featured projects" title="Technical work. Tangible detail." /><Button to="/projects" secondary>Explore all projects</Button></div>
      <div className="hp-project-grid">{projects.map(([title, category, image, text, slug]) => <Link className="hp-project-card" key={title} to={projectPath(slug)} aria-label={'View project portfolio: ' + title}><div className="hp-project-photo"><img src={'./images/' + image} alt={'Original ArMiL project presentation: ' + title} width="1000" height="750" loading="lazy" decoding="async" /></div><div className="hp-card-body"><span className="hp-kicker">{category}</span><h3>{title}</h3><p>{text}</p><span className="hp-card-link">View project portfolio <ArrowUpRight size={18} /></span></div></Link>)}</div>
    </div></section>
    <section className="hp-section hp-model-section" aria-label="Interactive Kite Stair model"><div className="hp-wrap">
      <Heading number="05" label="Explore the engineering" title="A closer look at Kite Stair.">Explore the original steel stair model. Load it when you are ready, then rotate and zoom to inspect the geometry.</Heading>
      <div className="hp-model-shell">{modelOpen ? <ModelBoundary><Suspense fallback={<div className="hp-model-fallback" role="status">Loading the interactive model…</div>}><HomepageModel /></Suspense></ModelBoundary> : <div className="hp-model-poster"><img src="./images/project-kite-stair.jpg" alt="Kite Stair model preview with multiple flights and steel support framing" width="1200" height="1000" loading="lazy" /><div><span className="hp-kicker">Kite Stair / Maryland</span><h3>Geometry worth exploring.</h3><p>The 3D model loads only when requested.</p><button className="hp-button hp-primary" type="button" onClick={() => setModelOpen(true)}>Load interactive model <Boxes size={18} /></button></div></div>}</div>
      {modelOpen && <button className="hp-button hp-secondary hp-unload" type="button" onClick={() => setModelOpen(false)}><RotateCcw size={18} />Return to model preview</button>}
    </div></section>
    <section className="hp-section hp-why" aria-label="Why choose ArMiL"><div className="hp-wrap"><Heading number="06" label="Why choose ArMiL" title="A considered approach to every detail." /><div className="hp-strength-grid">{strengths.map(([Icon, title, text]) => <div className="hp-strength" key={title}><Icon size={26} aria-hidden="true" /><h3>{title}</h3><p>{text}</p></div>)}</div></div></section>
    <section className="hp-section hp-estimation" aria-label="Estimation and material take-offs"><div className="hp-wrap"><div className="hp-panel hp-promo"><div><span className="hp-kicker">07 / Estimation &amp; material take-offs</span><h2>Start with a clearer picture of your materials.</h2><p>Organized quantities and practical estimating support help your team prepare bids and plan steel project requirements.</p></div><div className="hp-actions"><Button to="/quote?service=estimation-takeoffs">Request an estimation quote</Button><Button to="/services/estimation-takeoffs" secondary>Explore take-offs</Button></div></div></div></section>
    <section className="hp-section hp-portal" aria-label="Future Client Portal"><div className="hp-wrap hp-panel hp-portal-panel"><div className="hp-portal-emblem" aria-hidden="true"><LockKeyhole size={42} /></div><div><span className="hp-kicker">08 / Client Portal · Coming soon</span><h2>A future space for connected project teams.</h2><p>An invitation-only Client Portal is planned. Portal access and online project features are not available yet. Contact ArMiL for current project coordination.</p><Button to="/contact" secondary>Contact our team</Button></div><span className="hp-status">Coming soon</span></div></section>
    <section className="hp-section hp-resources" aria-label="Tools and resources"><div className="hp-wrap hp-resource-grid">{[['Engineering Tools','Practical calculators and reference tools for your workflow.','/tools'],['Digital Store','Explore existing Tekla resources, templates and workflow tools.','/store'],['Resources','Read technical articles and steel detailing references.','/resources']].map(([title,text,to]) => <Link className="hp-resource-card" to={to} key={title}><h3>{title}<ArrowUpRight size={21} /></h3><p>{text}</p></Link>)}</div></section>
    <section className="hp-section hp-contact" aria-label="Contact and quotation"><div className="hp-wrap hp-panel hp-final"><span className="hp-kicker">Let’s discuss your next project</span><h2>Bring precision to your next connection.</h2><p>Tell us about your detailing, modeling, coordination or take-off requirements.</p><div className="hp-actions"><Button /><Button to="/contact" secondary>Contact ArMiL</Button><Button to="/tools/steel-weight" secondary>Steel Weight Calculator</Button></div></div></section>
    <FloatingChatBox />
  </div>;
}


