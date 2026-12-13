import { services, servicePath, quotePath } from '../data/services';
import { ServiceShell, ServiceHero, ServiceHeading, ServiceButton, serviceIcons } from '../components/ServiceLayout';
import FloatingChatBox from '../components/FloatingChatBox';
export default function Services() {
  return <ServiceShell>
    <ServiceHero title="Precision across every project interface." introduction="Six connected engineering and detailing services. Clear documentation, fabrication-minded thinking and practical support from planning to the field." image="structural.jpg" alt="Structural steel construction frame beneath cranes"><ServiceButton to="/quote">Request a Quote</ServiceButton><ServiceButton to="/projects" secondary>View Our Projects</ServiceButton></ServiceHero>
    <section className="sv-section sv-overview" aria-label="Engineering services"><div className="sv-wrap">
      <ServiceHeading label="01 / Our services" title="Focused expertise. Connected delivery.">Explore each discipline, review the scope and tell us what your project needs.</ServiceHeading>
      <div className="sv-cards">{services.map((service,index) => { const Icon=serviceIcons[service.icon]; return <article className="sv-card" id={service.legacyId || service.slug} key={service.slug}>
        {service.legacyId && <span id={service.slug} className="sv-anchor" />}
        <div className="sv-card-photo"><img src={'./images/home-v2/' + service.image} alt={service.alt} width="900" height="600" loading="lazy" decoding="async" /><span>0{index + 1} / Expertise</span></div>
        <div className="sv-card-body"><Icon size={26} aria-hidden="true" /><h2>{service.title}</h2><p>{service.summary}</p>
        <details><summary>Explore service summary</summary><p>{service.intro}</p><ul>{service.scope.slice(0,3).map(text => <li key={text}>{text}</li>)}</ul></details>
        <div className="sv-actions"><ServiceButton to={servicePath(service.slug)} secondary>View Service</ServiceButton><ServiceButton to={quotePath(service.slug)}>Request a Quote</ServiceButton></div></div>
      </article>; })}</div>
    </div></section>
    <section className="sv-section sv-technology"><div className="sv-wrap sv-split"><div className="sv-panel"><ServiceHeading label="02 / Engineering technology" title="Model, coordinate and document with purpose." /><p>Tekla Structures supports coordinated 3D steel modeling, fabrication and erection documentation, revision coordination and material take-offs.</p><p>Our focus is practical: connecting drawing information with geometry, project interfaces and fabrication requirements.</p><ServiceButton to={servicePath('structural-steel-detailing')} secondary>Explore steel detailing</ServiceButton></div><figure className="sv-project-image"><img src="./images/project-durga-temple.jpg" alt="Original ArMiL Durga Temple engineering model showing structural steel framing" width="1200" height="900" loading="lazy" decoding="async" /><figcaption>Durga Temple, Virginia / Original ArMiL model presentation</figcaption></figure></div></section>
    <section className="sv-section sv-regional"><div className="sv-wrap sv-panel"><ServiceHeading label="03 / Regional perspective" title="Virginia. Maryland. Washington, DC." /><p>Field verification and project coordination support across the DMV, with scope and site access agreed for each project.</p><div className="sv-actions"><ServiceButton to={servicePath('field-verification')} secondary>Explore Field Verification</ServiceButton><ServiceButton to="/contact" secondary>Discuss Your Location</ServiceButton></div></div></section>
    <section className="sv-section"><div className="sv-wrap sv-panel sv-final"><span className="sv-label">Let's discuss your scope</span><h2>Bring your next project into focus.</h2><p>Share your drawings, coordination needs and project priorities with ArMiL.</p><div className="sv-actions"><ServiceButton to="/quote">Request a Quote</ServiceButton><ServiceButton to="/contact" secondary>Contact Us</ServiceButton></div></div></section>
    <FloatingChatBox />
  </ServiceShell>;
}
