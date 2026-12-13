import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Ruler, ShieldCheck, Handshake, Lightbulb, UsersRound, BadgeCheck, ClipboardList, Layers3, Boxes, ScanLine, FileCheck2, Building2, House, Landmark, MapPin, MessagesSquare, Target, Compass, GitPullRequestArrow } from 'lucide-react';
import './About.css';
import { servicePath } from '../data/services';

const values = [
  [Ruler, 'Precision', 'Careful geometry, clear dimensions and attention to the details that connect a project.'],
  [ShieldCheck, 'Quality', 'Thoughtful review and consistent technical documentation throughout the detailing workflow.'],
  [Handshake, 'Integrity', 'Clear scope, honest communication and responsible handling of project information.'],
  [Lightbulb, 'Innovation', 'Practical use of modeling technology to improve clarity and support informed decisions.'],
  [UsersRound, 'Collaboration', 'Constructive coordination with contractors, fabricators, engineers and project teams.'],
  [BadgeCheck, 'Reliability', 'Responsive communication, organized revisions and dependable project follow-through.'],
];
const services = [
  [ClipboardList, 'Project Management', 'project-management'],
  [Building2, 'Structural Steel Detailing', 'structural-steel-detailing'],
  [Layers3, 'Miscellaneous Steel Detailing', 'misc-steel-detailing'],
  [GitPullRequestArrow, 'Connection Design', 'connection-design'],
  [Ruler, 'Estimation & Material Take-Offs', 'estimation-takeoffs'],
  [MapPin, 'Field Verification — DMV Area', 'field-verification'],
];
const workflow = [
  [ClipboardList, 'Review', 'Understand the project documents, scope, interfaces and information needed to begin.'],
  [Compass, 'Plan', 'Organize the detailing approach, coordination priorities and deliverable requirements.'],
  [Boxes, 'Model', 'Develop coordinated steel geometry and detailing information using Tekla Structures.'],
  [ScanLine, 'Verify', 'Review dimensions, connections, drawing consistency and coordination questions.'],
  [FileCheck2, 'Deliver', 'Issue organized documentation and support revisions, fabrication and construction coordination.'],
];
const industries = [
  [House, 'Residential', 'Steel detailing for residential project requirements.'],
  [Building2, 'Commercial', 'Coordinated documentation for commercial project teams.'],
  [Landmark, 'Institutional', 'Detailing support for institutional building projects.'],
  [Boxes, 'Structural steel', 'Steel framing models, shop drawings and erection information.'],
  [Layers3, 'Miscellaneous metals', 'Stairs, railings, ladders and related steel assemblies.'],
];
function Button({ to, children, secondary = false }) {
  return <Link className={'ap-button ' + (secondary ? 'ap-secondary' : 'ap-primary')} to={to}>{children}<ArrowUpRight size={18} aria-hidden="true" /></Link>;
}
function Label({ children }) { return <span className="ap-label">{children}</span>; }
function Heading({ number, label, title, children }) {
  return <div className="ap-heading"><Label>{number} / {label}</Label><h2>{title}</h2>{children && <p>{children}</p>}</div>;
}
export default function About() {
  const page = useRef(null);
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.dataset.inView = 'true';
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -60px 0px', threshold: .08 });
    page.current.querySelectorAll('.ap-section, .ap-workflow').forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);
  return <div className="ap-about" ref={page}>
    <section className="ap-hero" aria-labelledby="ap-title">
      <img className="ap-hero-photo" src="./images/home-v2/structural.jpg" alt="Structural steel frame taking shape beneath construction cranes" width="1800" height="1200" fetchpriority="high" decoding="async" />
      <div className="ap-hero-overlay" />
      <div className="ap-wrap ap-hero-layout">
        <div className="ap-panel ap-hero-panel"><Label>About ArMiL Engineering &amp; Detailing LLC</Label><h1 id="ap-title">Engineering Precision.<br />Delivered with Confidence.</h1><p>Steel detailing, Tekla Structures modeling and engineering coordination—focused on clear documentation, practical buildability and reliable project support.</p><div className="ap-actions"><Button to="/services" secondary>Explore Our Services</Button><Button to="/quote">Request a Quote</Button></div></div>
        <div className="ap-hero-note"><span aria-hidden="true">01 / ArMiL</span><p>Connecting design intent with the realities of fabrication and construction.</p><span>Virginia · Maryland · Washington, DC</span></div>
      </div>
    </section>

    <section className="ap-section ap-who" aria-label="Who we are"><div className="ap-wrap ap-two-column">
      <div className="ap-panel"><Heading number="01" label="Who we are" title="Technical understanding. Practical project thinking." /><p>ArMiL Engineering &amp; Detailing LLC supports structural and miscellaneous steel projects through engineering coordination, steel detailing and Tekla Structures modeling.</p><p>Our work brings fabrication-minded deliverables together with construction and field support. We focus on precision, reliability and professional communication so project teams can work from clear, coordinated information.</p><p>We work alongside contractors, fabricators and engineering teams to connect model geometry, drawing requirements and real project conditions.</p></div>
      <figure className="ap-figure"><img src="./images/home-v2/architecture.jpg" alt="Interconnected steel members and bracing within an architectural bridge" width="1800" height="1200" loading="lazy" decoding="async" /><figcaption><span>Clarity at every interface</span>Detailing with the bigger picture in mind.</figcaption></figure>
    </div></section>

    <section className="ap-section ap-purpose" aria-label="Our mission and vision"><div className="ap-wrap">
      <Heading number="02" label="Our purpose" title="A shared direction for the work ahead." />
      <p className="ap-owner-note"><FileCheck2 size={19} aria-hidden="true" />Proposed Mission and Vision statements — for owner review.</p>
      <div className="ap-purpose-grid">
        <article className="ap-panel ap-purpose-card"><Target className="ap-feature-icon" size={32} aria-hidden="true" /><h3>Our Mission</h3><p>To deliver accurate, coordinated and fabrication-minded engineering and detailing solutions that support efficient project execution and dependable construction outcomes.</p></article>
        <article className="ap-panel ap-purpose-card"><Compass className="ap-feature-icon" size={32} aria-hidden="true" /><h3>Our Vision</h3><p>To become a trusted engineering and detailing partner recognized for technical excellence, innovation, reliability and long-term professional relationships.</p></article>
      </div>
    </div></section>

    <section className="ap-section ap-values" aria-label="Core values"><div className="ap-wrap">
      <Heading number="03" label="Core values" title="The principles behind every detail." />
      <div className="ap-value-grid">{values.map(([Icon, title, text], index) => <article className="ap-value-card" key={title}><div className="ap-card-top"><Icon size={25} aria-hidden="true" /><span>0{index + 1}</span></div><h3>{title}</h3><p>{text}</p></article>)}</div>
    </div></section>

    <section className="ap-section ap-expertise" aria-label="Engineering expertise"><div className="ap-wrap">
      <Heading number="04" label="Engineering expertise" title="Focused services. Coordinated thinking.">Explore the disciplines that support steel detailing, engineering coordination and practical project delivery.</Heading>
      <div className="ap-service-grid">{services.map(([Icon, title, id]) => <Link key={id} to={servicePath(id)} className="ap-service"><Icon size={24} aria-hidden="true" /><span>{title}</span><ArrowUpRight size={18} aria-hidden="true" /></Link>)}</div>
    </div></section>

    <section className="ap-section ap-technology" aria-label="Engineering technology"><div className="ap-wrap ap-two-column">
      <figure className="ap-figure ap-original-model"><img src="./images/project-durga-temple.jpg" alt="Original ArMiL Durga Temple steel model showing the building framing and connection details" width="1200" height="900" loading="lazy" decoding="async" /><figcaption><span>Original ArMiL engineering presentation</span>Durga Temple · Virginia</figcaption></figure>
      <div className="ap-panel"><Heading number="05" label="Engineering technology" title="Tekla Structures. Purposeful coordination." /><p>Coordinated 3D steel modeling helps connect geometry, drawing information and material quantities within a constructability-focused workflow.</p><ul className="ap-technology-list">{['Coordinated 3D steel modeling','Fabrication and erection documentation','Engineering coordination','Revision management','Material take-offs','Constructability-focused workflows'].map((text) => <li key={text}><FileCheck2 size={18} aria-hidden="true" />{text}</li>)}</ul><Button to="/projects" secondary>View Our Projects</Button></div>
    </div></section>

    <section className="ap-section ap-process" aria-label="Engineering workflow"><div className="ap-wrap">
      <Heading number="06" label="How we work" title="A clear path from review to delivery.">Five connected stages keep project information organized and coordination questions visible.</Heading>
      <ol className="ap-workflow" aria-label="Five-stage engineering workflow">{workflow.map(([Icon, title, text], index) => <li key={title} className="ap-stage" style={{'--stage-delay':index * 90 + 'ms'}}><div className="ap-stage-top"><span className="ap-stage-number">0{index + 1}</span><Icon size={26} aria-hidden="true" /></div><h3>{title}</h3><p>{text}</p></li>)}</ol>
    </div></section>

    <section className="ap-section ap-industries" aria-label="Industries we serve"><div className="ap-wrap">
      <Heading number="07" label="Industries we serve" title="Built around the needs of steel projects." />
      <div className="ap-industry-grid">{industries.map(([Icon,title,text]) => <article key={title} className="ap-industry"><Icon size={25} aria-hidden="true" /><h3>{title}</h3><p>{text}</p></article>)}</div>
    </div></section>

    <section className="ap-section ap-region" aria-label="Regional coverage"><div className="ap-wrap ap-two-column">
      <div className="ap-panel"><Heading number="08" label="Regional coverage" title="Connected across the DMV." /><p>We support projects across Virginia, Maryland and Washington, DC, including field verification and coordination where the project requires it.</p><ul className="ap-regions">{['Virginia','Maryland','Washington, DC'].map((place) => <li key={place}><MapPin size={19} aria-hidden="true" />{place}</li>)}</ul><Button to="/contact" secondary>Discuss Your Project Location</Button></div>
      <figure className="ap-figure ap-region-photo"><img src="./images/theme-washington-dc.jpg" alt="Washington Monument and fountain at sunset in Washington, DC" width="1400" height="900" loading="lazy" decoding="async" /><figcaption><span>Virginia / Maryland / Washington, DC</span>Regional perspective. Project-focused support.</figcaption></figure>
    </div></section>

    <section className="ap-section ap-partner" aria-label="Why partner with ArMiL"><div className="ap-wrap ap-panel ap-partner-panel">
      <Heading number="09" label="Why partner with ArMiL" title="Good coordination starts with a clear connection." />
      <div className="ap-partner-grid"><div><Ruler size={27} aria-hidden="true" /><h3>Precision &amp; buildability</h3><p>Fabrication-minded detailing and coordinated deliverables that respect geometry, interfaces and construction requirements.</p></div><div><MessagesSquare size={27} aria-hidden="true" /><h3>Professional communication</h3><p>Clear coordination questions, organized revision information and practical dialogue with the project team.</p></div><div><Handshake size={27} aria-hidden="true" /><h3>Reliable project support</h3><p>A collaborative approach to project needs, built around dependable support and long-term professional relationships.</p></div></div>
    </div></section>

    <section className="ap-section ap-final" aria-label="Discuss your next project"><div className="ap-wrap ap-panel ap-cta">
      <Label>Let’s connect</Label><h2>Discuss Your Next Project.</h2><p>Bring us your steel detailing, modeling, coordination or material take-off requirements.</p><div className="ap-actions"><Button to="/quote">Request a Quote</Button><Button to="/services" secondary>Explore Our Services</Button><Button to="/projects" secondary>View Our Projects</Button></div>
    </div></section>
  </div>;
}

